import clsx, { type ClassValue } from "clsx";

import type { SocialLinks } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function sanitizeUsername(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 20);
}

export function generateUsernameFromEmail(email: string) {
  const seed = email.split("@")[0] || "linkfolio";
  const sanitized = sanitizeUsername(seed);
  return sanitized.length >= 3 ? sanitized : `user-${sanitized || "folio"}`;
}

export function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

export function normalizeHostname(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");
}

export function normalizeCustomDomain(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  try {
    const candidate = /^[a-z]+:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return normalizeHostname(new URL(candidate).hostname);
  } catch {
    return "";
  }
}

export function isValidCustomDomain(value: string) {
  return /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value);
}

export function isPrimarySiteHostname(value: string) {
  const hostname = normalizeHostname(value);

  if (!hostname) {
    return false;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  try {
    if (siteUrl) {
      const primaryHost = normalizeHostname(new URL(siteUrl).hostname);

      if (primaryHost && hostname === primaryHost) {
        return true;
      }
    }
  } catch {
    // Ignore malformed site URLs and fall back to the localhost checks below.
  }

  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0";
}

export function normalizeGoogleTagId(value: string) {
  return value.trim().toUpperCase();
}

export function isValidGoogleTagId(value: string) {
  return /^(G-[A-Z0-9]+|AW-[A-Z0-9-]+)$/i.test(value);
}

export function normalizeSocialLinks(links: SocialLinks) {
  const normalized = Object.entries(links).reduce<SocialLinks>((acc, [key, value]) => {
    if (typeof value === "string" && value.trim()) {
      acc[key as keyof SocialLinks] = normalizeUrl(value);
    }
    return acc;
  }, {});

  return normalized;
}

export function formatPublicUrl(username: string, customDomain?: string | null) {
  const domain = normalizeCustomDomain(customDomain ?? "");

  if (domain) {
    return `https://${domain}`;
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return `${baseUrl.replace(/\/$/, "")}/${username}`;
}

export function formatResumeUrl(username: string, customDomain?: string | null) {
  return `${formatPublicUrl(username, customDomain)}/resume`;
}

export function getRequestHostname(
  headersLike:
    | Headers
    | {
        get(name: string): string | null;
      }
) {
  const forwardedHost = headersLike.get("x-forwarded-host");
  const host = forwardedHost?.split(",")[0] ?? headersLike.get("host");
  return normalizeHostname(host ?? "");
}

export function extractStorageObjectPath(
  publicUrl: string | null | undefined,
  bucket: "avatars" | "projects",
  ownerId?: string
) {
  if (!publicUrl) {
    return null;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    return null;
  }

  try {
    const assetUrl = new URL(publicUrl);
    const supabaseOrigin = new URL(supabaseUrl).origin;

    if (assetUrl.origin !== supabaseOrigin) {
      return null;
    }

    const prefix = `/storage/v1/object/public/${bucket}/`;

    if (!assetUrl.pathname.startsWith(prefix)) {
      return null;
    }

    const objectPath = decodeURIComponent(assetUrl.pathname.slice(prefix.length));

    if (!objectPath) {
      return null;
    }

    if (ownerId) {
      const [topLevelFolder] = objectPath.split("/");

      if (topLevelFolder !== ownerId) {
        return null;
      }
    }

    return objectPath;
  } catch {
    return null;
  }
}

export function moveListItem<T>(items: T[], fromIndex: number, toIndex: number) {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }

  const nextItems = [...items];
  const [movedItem] = nextItems.splice(fromIndex, 1);
  nextItems.splice(toIndex, 0, movedItem);
  return nextItems;
}

export function socialLinkEntries(links: SocialLinks) {
  return Object.entries(links).filter(([, value]) => Boolean(value));
}
