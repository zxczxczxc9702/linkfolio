"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/shared/button";
import { templateOptions } from "@/lib/templates/themes";
import { createClient } from "@/lib/supabase/client";
import type { PortfolioBundle, SocialLinks, TemplateKey } from "@/lib/types";
import { formatPublicUrl } from "@/lib/utils";

type ProfileEditorProps = {
  bundle: PortfolioBundle;
};

export function ProfileEditor({ bundle }: ProfileEditorProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [form, setForm] = useState({
    username: bundle.user.username,
    name: bundle.profile.name ?? "",
    jobTitle: bundle.profile.job_title ?? "",
    bio: bundle.profile.bio ?? "",
    avatar: bundle.profile.avatar ?? "",
    template: bundle.profile.template,
    socialLinks: {
      website: bundle.profile.social_links.website ?? "",
      github: bundle.profile.social_links.github ?? "",
      linkedin: bundle.profile.social_links.linkedin ?? "",
      twitter: bundle.profile.social_links.twitter ?? "",
      dribbble: bundle.profile.social_links.dribbble ?? "",
      behance: bundle.profile.social_links.behance ?? ""
    }
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  function updateSocialLink(key: keyof SocialLinks, value: string) {
    setForm((current) => ({
      ...current,
      socialLinks: {
        ...current.socialLinks,
        [key]: value
      }
    }));
  }

  async function handleAvatarUpload(file: File) {
    setUploading(true);
    setError("");
    setMessage("");

    const extension = file.name.split(".").pop() || "png";
    const path = `${bundle.user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, {
      upsert: true
    });

    setUploading(false);

    if (uploadError) {
      setError(uploadError.message);
      return;
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    setForm((current) => ({
      ...current,
      avatar: data.publicUrl
    }));
    setMessage("Avatar uploaded. Save to publish it.");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    });

    const result = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(result.error || "Unable to save your profile.");
      return;
    }

    setMessage("Profile updated.");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <span className="inline-flex rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              Portfolio builder
            </span>
            <h1 className="font-display text-4xl font-semibold text-slate-900">Shape your public story</h1>
            <p className="max-w-2xl text-sm text-slate-600">
              Update your identity, switch templates, and keep your public page sharp.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-700">
            Live URL:{" "}
            <a className="font-semibold text-slate-900 underline underline-offset-4" href={formatPublicUrl(form.username)}>
              {formatPublicUrl(form.username)}
            </a>
          </div>
        </div>
      </section>

      <form className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]" onSubmit={handleSubmit}>
        <div className="space-y-8 rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Public username</span>
              <input
                required
                minLength={3}
                maxLength={20}
                value={form.username}
                onChange={(event) =>
                  setForm((current) => ({ ...current, username: event.target.value.toLowerCase() }))
                }
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
                placeholder="john"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Full name</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
                placeholder="John Carter"
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Job title</span>
              <input
                value={form.jobTitle}
                onChange={(event) => setForm((current) => ({ ...current, jobTitle: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
                placeholder="Full-stack engineer and product designer"
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Bio</span>
              <textarea
                rows={6}
                value={form.bio}
                onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
                className="w-full rounded-3xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
                placeholder="Write a short intro, what you build, and the kind of work you want next."
              />
            </label>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-slate-900">Social links</h2>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Optional</p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {(
                [
                  ["website", "Website"],
                  ["github", "GitHub"],
                  ["linkedin", "LinkedIn"],
                  ["twitter", "Twitter / X"],
                  ["dribbble", "Dribbble"],
                  ["behance", "Behance"]
                ] as Array<[keyof SocialLinks, string]>
              ).map(([key, label]) => (
                <label key={key} className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">{label}</span>
                  <input
                    value={form.socialLinks[key] ?? ""}
                    onChange={(event) => updateSocialLink(key, event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
                    placeholder="https://"
                  />
                </label>
              ))}
            </div>
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {message ? <p className="text-sm text-teal-700">{message}</p> : null}

          <Button type="submit" disabled={saving || uploading}>
            {saving ? "Saving..." : "Save profile"}
          </Button>
        </div>

        <div className="space-y-8">
          <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
            <div className="space-y-3">
              <h2 className="font-display text-2xl text-slate-900">Avatar</h2>
              <p className="text-sm text-slate-600">Upload a photo or brand mark from Supabase Storage.</p>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[2rem] bg-slate-100">
                {form.avatar ? (
                  <img src={form.avatar} alt={form.name || bundle.user.username} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-3xl font-display text-slate-500">
                    {(form.name || bundle.user.username).slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Upload avatar</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void handleAvatarUpload(file);
                    }
                  }}
                  className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Avatar URL</span>
                <input
                  value={form.avatar}
                  onChange={(event) => setForm((current) => ({ ...current, avatar: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
                  placeholder="https://..."
                />
              </label>

              {uploading ? <p className="text-sm text-slate-500">Uploading avatar...</p> : null}
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
            <div className="space-y-3">
              <h2 className="font-display text-2xl text-slate-900">Template</h2>
              <p className="text-sm text-slate-600">Pick the public presentation that fits your audience.</p>
            </div>

            <div className="mt-6 space-y-4">
              {templateOptions.map((option) => {
                const active = form.template === option.key;
                return (
                  <label
                    key={option.key}
                    className={`block cursor-pointer rounded-3xl border p-5 transition ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="template"
                      className="sr-only"
                      checked={active}
                      onChange={() =>
                        setForm((current) => ({
                          ...current,
                          template: option.key as TemplateKey
                        }))
                      }
                    />
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-display text-2xl">{option.label}</p>
                        <p className={active ? "text-sm text-slate-300" : "text-sm text-slate-600"}>
                          {option.blurb}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
                          active ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {option.key}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}
