import type { User } from "@supabase/supabase-js";

import type {
  PortfolioBundle,
  ProfileRecord,
  ProfileUpdatePayload,
  ProjectPayload,
  ProjectRecord,
  SiteSettingsPayload,
  SocialLinks,
  UserRecord
} from "@/lib/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  extractStorageObjectPath,
  generateUsernameFromEmail,
  isPrimarySiteHostname,
  isValidCustomDomain,
  isValidGoogleTagId,
  normalizeCustomDomain,
  normalizeGoogleTagId,
  normalizeSocialLinks,
  normalizeUrl,
  sanitizeUsername
} from "@/lib/utils";

type SupabaseLike = Awaited<ReturnType<typeof createClient>>;
type StorageBucket = "avatars" | "projects";

function mapUserRecord(user: Partial<UserRecord> | null | undefined, userId = ""): UserRecord {
  return {
    id: user?.id ?? userId,
    email: user?.email ?? "",
    username: user?.username ?? "",
    plan: user?.plan ?? "free",
    custom_domain: user?.custom_domain ?? null,
    analytics_google_tag_id: user?.analytics_google_tag_id ?? null,
    analytics_plausible_domain: user?.analytics_plausible_domain ?? null,
    paddle_customer_id: user?.paddle_customer_id ?? null,
    paddle_subscription_id: user?.paddle_subscription_id ?? null,
    paddle_price_id: user?.paddle_price_id ?? null,
    subscription_status: user?.subscription_status ?? null,
    current_period_end: user?.current_period_end ?? null,
    paddle_event_id: user?.paddle_event_id ?? null,
    paddle_event_occurred_at: user?.paddle_event_occurred_at ?? null,
    created_at: user?.created_at ?? new Date().toISOString()
  };
}

function mapProfileRecord(profile: Partial<ProfileRecord> | null | undefined, userId: string): ProfileRecord {
  return {
    user_id: userId,
    name: profile?.name ?? "",
    job_title: profile?.job_title ?? "",
    bio: profile?.bio ?? "",
    avatar: profile?.avatar ?? "",
    social_links: (profile?.social_links as SocialLinks | undefined) ?? {},
    template: profile?.template ?? "minimal",
    updated_at: profile?.updated_at ?? new Date().toISOString()
  };
}

async function removeStorageObjectIfOwned(
  bucket: StorageBucket,
  publicUrl: string | null | undefined,
  userId: string
) {
  const objectPath = extractStorageObjectPath(publicUrl, bucket, userId);

  if (!objectPath || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return;
  }

  const admin = createAdminClient();
  const { error } = await admin.storage.from(bucket).remove([objectPath]);

  if (error && !/not found/i.test(error.message)) {
    throw new Error(error.message);
  }
}

async function syncProjectOrderIndexes(
  supabase: SupabaseLike,
  userId: string,
  projectIds: string[]
) {
  if (projectIds.length === 0) {
    return;
  }

  const results = await Promise.all(
    projectIds.map((projectId, orderIndex) =>
      supabase
        .from("projects")
        .update({ order_index: orderIndex })
        .eq("id", projectId)
        .eq("user_id", userId)
    )
  );

  const failedResult = results.find((result) => result.error);

  if (failedResult?.error) {
    throw new Error(failedResult.error.message);
  }
}

async function findAvailableUsername(
  supabase: SupabaseLike,
  candidate: string,
  currentUserId?: string
) {
  const base = sanitizeUsername(candidate) || "linkfolio";
  let suffix = 0;

  while (suffix < 100) {
    const nextCandidate = suffix === 0 ? base : `${base}${suffix}`;
    const { data } = await supabase
      .from("users")
      .select("id")
      .eq("username", nextCandidate)
      .maybeSingle();

    if (!data || data.id === currentUserId) {
      return nextCandidate;
    }

    suffix += 1;
  }

  return `${base}${Date.now().toString().slice(-4)}`;
}

export async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return { supabase, authUser: user };
}

export async function syncUserRecord(authUser: User) {
  const supabase = await createClient();

  const email = authUser.email ?? "";
  const defaultUsername = generateUsernameFromEmail(email);
  const username = await findAvailableUsername(supabase, defaultUsername, authUser.id);

  const { data: existingUser } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  const nextUserRecord = existingUser
    ? {
        email,
        username: existingUser.username || username
      }
    : {
        id: authUser.id,
        email,
        username
      };

  const { error: userError } = existingUser
    ? await supabase.from("users").update(nextUserRecord).eq("id", authUser.id)
    : await supabase.from("users").insert(nextUserRecord);

  if (userError) {
    throw new Error(userError.message);
  }

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", authUser.id)
    .maybeSingle();

  if (!existingProfile) {
    const { error: profileError } = await supabase.from("profiles").insert({
      user_id: authUser.id,
      name: authUser.user_metadata?.full_name ?? "",
      job_title: "",
      bio: "",
      avatar: "",
      social_links: {},
      template: "minimal"
    });

    if (profileError) {
      throw new Error(profileError.message);
    }
  }
}

export async function getCurrentPortfolioBundle() {
  const { supabase, authUser } = await getAuthenticatedUser();

  if (!authUser) {
    return null;
  }

  await syncUserRecord(authUser);

  const [{ data: user }, { data: profile }, { data: projects }] = await Promise.all([
    supabase.from("users").select("*").eq("id", authUser.id).maybeSingle(),
    supabase.from("profiles").select("*").eq("user_id", authUser.id).maybeSingle(),
    supabase
      .from("projects")
      .select("*")
      .eq("user_id", authUser.id)
      .order("order_index", { ascending: true })
      .order("created_at", { ascending: true })
  ]);

  if (!user || !profile) {
    return null;
  }

  return {
    user: mapUserRecord(user as UserRecord | null, authUser.id),
    profile: mapProfileRecord(profile as ProfileRecord | null, authUser.id),
    projects: (projects as ProjectRecord[] | null) ?? []
  } satisfies PortfolioBundle;
}

export async function getPortfolioByUsername(username: string) {
  const supabase = createAdminClient();
  const normalizedUsername = sanitizeUsername(username);

  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("username", normalizedUsername)
    .maybeSingle();

  if (!user) {
    return null;
  }

  const [{ data: profile }, { data: projects }] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("order_index", { ascending: true })
      .order("created_at", { ascending: true })
  ]);

  return {
    user: mapUserRecord(user as UserRecord | null, user.id),
    profile: mapProfileRecord(profile as ProfileRecord | null, user.id),
    projects: (projects as ProjectRecord[] | null) ?? []
  } satisfies PortfolioBundle;
}

export async function getPortfolioByCustomDomain(hostname: string) {
  const normalizedDomain = normalizeCustomDomain(hostname);

  if (
    !normalizedDomain ||
    !isValidCustomDomain(normalizedDomain) ||
    isPrimarySiteHostname(normalizedDomain)
  ) {
    return null;
  }

  const supabase = createAdminClient();
  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("custom_domain", normalizedDomain)
    .eq("plan", "pro")
    .maybeSingle();

  if (!user) {
    return null;
  }

  const [{ data: profile }, { data: projects }] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("order_index", { ascending: true })
      .order("created_at", { ascending: true })
  ]);

  return {
    user: mapUserRecord(user as UserRecord | null, user.id),
    profile: mapProfileRecord(profile as ProfileRecord | null, user.id),
    projects: (projects as ProjectRecord[] | null) ?? []
  } satisfies PortfolioBundle;
}

export async function updateProfileForCurrentUser(payload: ProfileUpdatePayload) {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    throw new Error("Unauthorized");
  }

  const supabase = await createClient();
  const nextUsername = sanitizeUsername(payload.username);

  if (nextUsername.length < 3) {
    throw new Error("Username must be at least 3 characters.");
  }

  const { data: conflictingUser } = await supabase
    .from("users")
    .select("id")
    .eq("username", nextUsername)
    .neq("id", bundle.user.id)
    .maybeSingle();

  if (conflictingUser) {
    throw new Error("That username is already taken.");
  }

  const socialLinks = normalizeSocialLinks(payload.socialLinks);
  const nextAvatar = payload.avatar.trim();

  const userPromise = supabase
    .from("users")
    .update({
      username: nextUsername
    })
    .eq("id", bundle.user.id);

  const profilePromise = supabase
    .from("profiles")
    .update({
      name: payload.name.trim(),
      job_title: payload.jobTitle.trim(),
      bio: payload.bio.trim(),
      avatar: nextAvatar,
      social_links: socialLinks,
      template: payload.template
    })
    .eq("user_id", bundle.user.id);

  const [{ error: userError }, { error: profileError }] = await Promise.all([
    userPromise,
    profilePromise
  ]);

  if (userError) {
    throw new Error(userError.message);
  }

  if (profileError) {
    throw new Error(profileError.message);
  }

  if (bundle.profile.avatar && bundle.profile.avatar !== nextAvatar) {
    await removeStorageObjectIfOwned("avatars", bundle.profile.avatar, bundle.user.id);
  }

  return getCurrentPortfolioBundle();
}

export async function updateSiteSettingsForCurrentUser(payload: SiteSettingsPayload) {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    throw new Error("Unauthorized");
  }

  const supabase = await createClient();
  const customDomainInput = payload.customDomain.trim();
  const customDomain = normalizeCustomDomain(payload.customDomain);
  const googleTagId = normalizeGoogleTagId(payload.googleTagId);
  const plausibleDomainInput = payload.plausibleDomain.trim();
  const plausibleDomain = normalizeCustomDomain(payload.plausibleDomain);

  if (customDomainInput && (!customDomain || !isValidCustomDomain(customDomain))) {
    throw new Error("Enter a valid custom domain like portfolio.example.com.");
  }

  if (customDomain && isPrimarySiteHostname(customDomain)) {
    throw new Error("Use a domain you control instead of the primary Linkfolio host.");
  }

  if (plausibleDomainInput && (!plausibleDomain || !isValidCustomDomain(plausibleDomain))) {
    throw new Error("Enter a valid Plausible domain.");
  }

  if (googleTagId && !isValidGoogleTagId(googleTagId)) {
    throw new Error("Google tag IDs should look like G-XXXXXXXXXX.");
  }

  if (
    bundle.user.plan !== "pro" &&
    (customDomain !== "" || googleTagId !== "" || plausibleDomain !== "")
  ) {
    throw new Error("Custom domains and analytics hooks are available on the Pro plan.");
  }

  if (customDomain) {
    const { data: conflictingUser } = await supabase
      .from("users")
      .select("id")
      .eq("custom_domain", customDomain)
      .neq("id", bundle.user.id)
      .maybeSingle();

    if (conflictingUser) {
      throw new Error("That custom domain is already connected to another account.");
    }
  }

  const { error } = await supabase
    .from("users")
    .update({
      custom_domain: customDomain || null,
      analytics_google_tag_id: googleTagId || null,
      analytics_plausible_domain: plausibleDomain || null
    })
    .eq("id", bundle.user.id);

  if (error) {
    throw new Error(error.message);
  }

  return getCurrentPortfolioBundle();
}

export async function createProjectForCurrentUser(payload: ProjectPayload) {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    throw new Error("Unauthorized");
  }

  if (bundle.user.plan === "free" && bundle.projects.length >= 3) {
    throw new Error("Free plans can publish up to 3 projects.");
  }

  if (!payload.title.trim()) {
    throw new Error("Project title is required.");
  }

  const supabase = await createClient();
  const nextImage = payload.image.trim();

  const { error } = await supabase.from("projects").insert({
    user_id: bundle.user.id,
    title: payload.title.trim(),
    description: payload.description.trim(),
    image: nextImage,
    link: normalizeUrl(payload.link),
    order_index: bundle.projects.length
  });

  if (error) {
    throw new Error(error.message);
  }

  return getCurrentPortfolioBundle();
}

export async function updateProjectForCurrentUser(payload: ProjectPayload) {
  if (!payload.id) {
    throw new Error("Project id is required.");
  }

  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    throw new Error("Unauthorized");
  }

  const project = bundle.projects.find((item) => item.id === payload.id);

  if (!project) {
    throw new Error("Project not found.");
  }

  if (!payload.title.trim()) {
    throw new Error("Project title is required.");
  }

  const supabase = await createClient();
  const nextImage = payload.image.trim();
  const { error } = await supabase
    .from("projects")
    .update({
      title: payload.title.trim(),
      description: payload.description.trim(),
      image: nextImage,
      link: normalizeUrl(payload.link)
    })
    .eq("id", payload.id)
    .eq("user_id", bundle.user.id);

  if (error) {
    throw new Error(error.message);
  }

  if (project.image && project.image !== nextImage) {
    await removeStorageObjectIfOwned("projects", project.image, bundle.user.id);
  }

  return getCurrentPortfolioBundle();
}

export async function deleteProjectForCurrentUser(projectId: string) {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    throw new Error("Unauthorized");
  }

  const project = bundle.projects.find((item) => item.id === projectId);

  if (!project) {
    throw new Error("Project not found.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", bundle.user.id);

  if (error) {
    throw new Error(error.message);
  }

  const remainingProjectIds = bundle.projects
    .filter((item) => item.id !== projectId)
    .map((item) => item.id);

  await syncProjectOrderIndexes(supabase, bundle.user.id, remainingProjectIds);
  await removeStorageObjectIfOwned("projects", project.image, bundle.user.id);

  return getCurrentPortfolioBundle();
}

export async function reorderProjectsForCurrentUser(projectIds: string[]) {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    throw new Error("Unauthorized");
  }

  if (projectIds.length !== bundle.projects.length) {
    throw new Error("Project order payload is incomplete.");
  }

  const expectedIds = new Set(bundle.projects.map((project) => project.id));

  if (
    projectIds.some((projectId) => !expectedIds.has(projectId)) ||
    expectedIds.size !== new Set(projectIds).size
  ) {
    throw new Error("Project order payload is invalid.");
  }

  const supabase = await createClient();
  await syncProjectOrderIndexes(supabase, bundle.user.id, projectIds);

  return getCurrentPortfolioBundle();
}
