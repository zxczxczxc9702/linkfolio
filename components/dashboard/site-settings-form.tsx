"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/shared/button";
import type { PortfolioBundle } from "@/lib/types";
import { formatPublicUrl, formatResumeUrl } from "@/lib/utils";

type SiteSettingsFormProps = {
  bundle: PortfolioBundle;
};

export function SiteSettingsForm({ bundle }: SiteSettingsFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    customDomain: bundle.user.custom_domain ?? "",
    googleTagId: bundle.user.analytics_google_tag_id ?? "",
    plausibleDomain: bundle.user.analytics_plausible_domain ?? ""
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isPro = bundle.user.plan === "pro";
  const hasAdvancedSettings = Boolean(
    bundle.user.custom_domain ||
      bundle.user.analytics_google_tag_id ||
      bundle.user.analytics_plausible_domain
  );
  const canSave =
    !saving &&
    (isPro ||
      (hasAdvancedSettings &&
        form.customDomain.trim() === "" &&
        form.googleTagId.trim() === "" &&
        form.plausibleDomain.trim() === ""));
  const publicUrl = formatPublicUrl(bundle.user.username, form.customDomain);
  const resumeUrl = formatResumeUrl(bundle.user.username, form.customDomain);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const response = await fetch("/api/settings", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    });

    const result = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(result.error || "Unable to save site settings.");
      return;
    }

    setMessage("Site settings updated.");
    router.refresh();
  }

  return (
    <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
      <div className="space-y-3">
        <h2 className="font-display text-2xl text-slate-900">Site settings</h2>
        <p className="text-sm text-slate-600">
          Pro accounts can map a custom domain and drop analytics hooks into the public portfolio.
        </p>
      </div>

      <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="space-y-5">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Custom domain</span>
              <input
                value={form.customDomain}
                onChange={(event) => setForm((current) => ({ ...current, customDomain: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
                placeholder="portfolio.example.com"
              />
              <p className="text-xs leading-6 text-slate-500">
                Enter the exact hostname you will connect in Vercel. Once DNS points here, the portfolio will render at
                the root domain and the resume will live at `/resume`.
              </p>
            </label>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Public preview</p>
              <p className="mt-3 break-all font-semibold text-slate-900">{publicUrl}</p>
              {isPro ? <p className="mt-2 break-all text-slate-500">Resume: {resumeUrl}</p> : null}
            </div>
          </div>

          <div className="space-y-5">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Google tag ID</span>
              <input
                value={form.googleTagId}
                onChange={(event) => setForm((current) => ({ ...current, googleTagId: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
                placeholder="G-XXXXXXXXXX"
              />
              <p className="text-xs leading-6 text-slate-500">
                Adds the gtag.js snippet to the public portfolio. Use a Google Analytics or Google Ads tag ID.
              </p>
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Plausible domain</span>
              <input
                value={form.plausibleDomain}
                onChange={(event) => setForm((current) => ({ ...current, plausibleDomain: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
                placeholder="example.com"
              />
              <p className="text-xs leading-6 text-slate-500">
                Loads Plausible for this domain with `data-domain` set to the value above.
              </p>
            </label>
          </div>
        </div>

        {!isPro ? (
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
            Custom domains and analytics hooks are available on Pro. You can still clear previously saved values after
            a downgrade, but new values will not save on the free plan.
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
            Connect the hostname in your Vercel project, point DNS to the deployment, then save it here. Linkfolio will
            render that portfolio when requests arrive on the configured host.
          </div>
        )}

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {message ? <p className="text-sm text-teal-700">{message}</p> : null}

        <Button type="submit" disabled={!canSave}>
          {saving ? "Saving..." : "Save site settings"}
        </Button>
      </form>
    </section>
  );
}
