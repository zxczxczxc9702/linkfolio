import { BillingActions } from "@/components/billing/billing-actions";
import { SiteSettingsForm } from "@/components/dashboard/site-settings-form";
import { buttonStyles } from "@/components/shared/button";
import { SignOutButton } from "@/components/shared/sign-out-button";
import { isPaddleClientConfigured } from "@/lib/billing/paddle";
import type { PortfolioBundle } from "@/lib/types";
import { formatPublicUrl, formatResumeUrl } from "@/lib/utils";

type SettingsPanelProps = {
  bundle: PortfolioBundle;
};

export function SettingsPanel({ bundle }: SettingsPanelProps) {
  const activeCustomDomain = bundle.user.plan === "pro" ? bundle.user.custom_domain : null;
  const publicUrl = formatPublicUrl(bundle.user.username, activeCustomDomain);
  const usernameUrl = formatPublicUrl(bundle.user.username);
  const resumeUrl = bundle.user.plan === "pro" ? formatResumeUrl(bundle.user.username, activeCustomDomain) : null;

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
            Settings
          </span>
          <h1 className="font-display text-4xl font-semibold text-slate-900">Manage your account</h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Billing is powered by Paddle, while Linkfolio keeps access control in Supabase.
          </p>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
          <h2 className="font-display text-2xl text-slate-900">Account</h2>
          <dl className="mt-6 space-y-4 text-sm">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <dt className="text-slate-500">Email</dt>
              <dd className="mt-1 font-semibold text-slate-900">{bundle.user.email}</dd>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <dt className="text-slate-500">Primary public URL</dt>
              <dd className="mt-1 font-semibold text-slate-900">{publicUrl}</dd>
            </div>
            {activeCustomDomain ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                <dt className="text-slate-500">Linkfolio fallback URL</dt>
                <dd className="mt-1 font-semibold text-slate-900">{usernameUrl}</dd>
              </div>
            ) : null}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <dt className="text-slate-500">Current plan</dt>
              <dd className="mt-1 font-semibold uppercase text-slate-900">{bundle.user.plan}</dd>
            </div>
            {resumeUrl ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                <dt className="text-slate-500">Resume URL</dt>
                <dd className="mt-1 font-semibold text-slate-900">{resumeUrl}</dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-6">
            <SignOutButton />
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
          <h2 className="font-display text-2xl text-slate-900">Billing</h2>
          <div className="mt-6 grid gap-4 text-sm">
            <div className="rounded-3xl border border-slate-200 p-5">
              <p className="font-semibold text-slate-900">Free</p>
              <p className="mt-2 text-slate-600">Subdomain, up to 3 projects, and Linkfolio branding in the footer.</p>
            </div>
            <div className="rounded-3xl border border-slate-900 bg-slate-900 p-5 text-white">
              <p className="font-semibold">Pro</p>
              <p className="mt-2 text-slate-300">
                Custom domain support, unlimited projects, public resume PDF download, and analytics hooks.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <BillingActions
              userId={bundle.user.id}
              email={bundle.user.email}
              plan={bundle.user.plan}
              subscriptionStatus={bundle.user.subscription_status}
              paddleCustomerId={bundle.user.paddle_customer_id}
              billingConfigured={isPaddleClientConfigured()}
              publicUrl={publicUrl}
              currentPeriodEnd={bundle.user.current_period_end}
            />
          </div>

          <a href={publicUrl} className={`${buttonStyles("primary")} mt-6`}>
            View public page
          </a>
        </section>
      </div>

      <SiteSettingsForm bundle={bundle} />
    </div>
  );
}
