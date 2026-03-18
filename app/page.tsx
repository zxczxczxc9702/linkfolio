import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, Check, Globe2, Layers3, Sparkles } from "lucide-react";

import { PublicPortfolio } from "@/components/portfolio/public-portfolio";
import { buttonStyles } from "@/components/shared/button";
import { LegalLinks } from "@/components/shared/legal-links";
import { Logo } from "@/components/shared/logo";
import { getPortfolioByCustomDomain } from "@/lib/supabase/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { templateOptions } from "@/lib/templates/themes";
import { cn, getRequestHostname } from "@/lib/utils";

const howItWorks = [
  {
    title: "Add your essentials",
    copy: "Name, role, bio, links, avatar, and a few best projects. Nothing more than what a hiring manager or client needs."
  },
  {
    title: "Pick a template",
    copy: "Minimal, developer, or designer. Switch instantly without restructuring your content."
  },
  {
    title: "Publish and share",
    copy: "Your public page lives at `linkfolio.app/username` with Linkfolio branding built in."
  }
];

const pricingTiers = [
  {
    name: "Free",
    price: "$0",
    description: "A clean Linkfolio-hosted portfolio with a 3-project cap.",
    features: ["linkfolio.app/username", "3 projects", "Public portfolio page", "Linkfolio footer"]
  },
  {
    name: "Pro",
    price: "$5",
    description: "For freelancers and indie builders who need more room and downloadable resumes.",
    features: ["Custom domain", "Unlimited projects", "Resume PDF", "Analytics hooks"]
  }
];

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const hostname = getRequestHostname(requestHeaders);
  const bundle = await getPortfolioByCustomDomain(hostname);

  if (!bundle) {
    return {
      title: "Linkfolio",
      description: "Create a personal portfolio and resume website in 3 minutes."
    };
  }

  return {
    title: `${bundle.profile.name || bundle.user.username} | Linkfolio`,
    description: bundle.profile.bio || `${bundle.profile.name || bundle.user.username}'s public portfolio`,
    alternates: {
      canonical: `https://${bundle.user.custom_domain}`
    }
  };
}

export default async function HomePage() {
  const requestHeaders = await headers();
  const hostname = getRequestHostname(requestHeaders);
  const customDomainBundle = await getPortfolioByCustomDomain(hostname);

  if (customDomainBundle) {
    return <PublicPortfolio bundle={customDomainBundle} resumeUrl="/resume" />;
  }

  let user = null;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user: authUser }
    } = await supabase.auth.getUser();

    user = authUser;
  }

  const primaryHref = user ? "/dashboard" : "/signup";

  return (
    <main>
      <section className="px-6 py-6 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-white/60 bg-white/70 p-4 shadow-soft backdrop-blur sm:p-6">
          <header className="flex flex-col gap-5 rounded-[2rem] bg-slate-950 px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <Logo inverted />
            <nav className="flex flex-wrap items-center gap-3 text-sm">
              <Link href="#how-it-works" className="rounded-full px-4 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
                How it works
              </Link>
              <Link href="#templates" className="rounded-full px-4 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
                Templates
              </Link>
              <Link href="#pricing" className="rounded-full px-4 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
                Pricing
              </Link>
              <Link href={user ? "/dashboard" : "/login"} className={buttonStyles("light")}>
                {user ? "Dashboard" : "Sign in"}
              </Link>
            </nav>
          </header>

          <div className="grid gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-16">
            <div className="space-y-8">
              <div className="space-y-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-teal-700">
                  <Sparkles className="h-4 w-4" />
                  Create your portfolio in 3 minutes
                </span>
                <h1 className="max-w-3xl font-display text-5xl leading-none text-slate-950 sm:text-6xl lg:text-7xl">
                  Ship a personal site before your coffee gets cold.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                  Linkfolio turns your basic profile, projects, and links into a polished public portfolio with a resume download and reusable templates.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href={primaryHref} className={buttonStyles("primary")}>
                  Create your page
                </Link>
                <Link href="#templates" className={buttonStyles("secondary")}>
                  Preview templates
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: "Audience", value: "Developers, designers, freelancers" },
                  { label: "Launch time", value: "3 minutes" },
                  { label: "Output", value: "Portfolio page + resume PDF" }
                ].map((item) => (
                  <div key={item.label} className="rounded-[1.75rem] border border-slate-200 bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{item.label}</p>
                    <p className="mt-3 text-lg font-semibold text-slate-900">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-x-12 top-8 h-48 rounded-full bg-teal-400/20 blur-3xl" />
              <div className="absolute bottom-0 right-0 h-56 w-56 rounded-full bg-orange-300/20 blur-3xl" />
              <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-slate-950 p-7 text-white shadow-[0_30px_80px_rgba(15,23,42,0.18)]">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.28em] text-cyan-300">live preview</p>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/80">linkfolio.app/john</span>
                </div>

                <div className="mt-8 rounded-[2rem] border border-cyan-400/20 bg-slate-900 p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-cyan-400/10 text-cyan-300">
                      JC
                    </div>
                    <div>
                      <h2 className="font-display text-3xl">John Carter</h2>
                      <p className="text-cyan-300">Full-stack engineer</p>
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-7 text-slate-300">
                    Building product-led SaaS, shipping side projects, and helping teams move faster from prototype to revenue.
                  </p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[1.5rem] border border-cyan-400/15 bg-slate-950 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">project</p>
                      <p className="mt-2 font-display text-2xl">ShipBoard</p>
                      <p className="mt-2 text-sm text-slate-400">Analytics for product teams.</p>
                    </div>
                    <div className="rounded-[1.5rem] border border-cyan-400/15 bg-slate-950 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">project</p>
                      <p className="mt-2 font-display text-2xl">Loopkit</p>
                      <p className="mt-2 text-sm text-slate-400">Customer interview CRM.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-[1.5rem] border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-300">
                  <span>Resume PDF, public page, and built-in growth footer</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="px-6 py-14 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">How it works</p>
            <h2 className="font-display text-4xl text-slate-950 sm:text-5xl">
              Short setup. Public-ready output.
            </h2>
            <p className="text-base leading-8 text-slate-600">
              Linkfolio is intentionally narrow. It removes builder friction so people can publish faster.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {howItWorks.map((step, index) => (
              <article key={step.title} className="rounded-[2rem] border border-white/60 bg-white/80 p-8 shadow-soft backdrop-blur">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  0{index + 1}
                </div>
                <h3 className="mt-6 font-display text-3xl text-slate-900">{step.title}</h3>
                <p className="mt-4 text-sm leading-7 text-slate-600">{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="templates" className="px-6 py-14 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Templates</p>
              <h2 className="font-display text-4xl text-slate-950 sm:text-5xl">Three simple directions</h2>
              <p className="text-base leading-8 text-slate-600">
                Enough variation to fit different audiences without turning setup into design work.
              </p>
            </div>
            <Link href={primaryHref} className={buttonStyles("secondary")}>
              Start building
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {templateOptions.map((template) => (
              <article key={template.key} className={cn("rounded-[2rem] p-6", template.cardClassName)}>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
                    {template.key}
                  </span>
                  <Layers3 className="h-4 w-4" />
                </div>
                <h3 className="mt-6 font-display text-4xl">{template.label}</h3>
                <p className="mt-4 text-sm leading-7 opacity-80">{template.blurb}</p>
                <div className="mt-8 space-y-3 rounded-[1.75rem] border border-current/10 p-5">
                  <div className="h-3 w-20 rounded-full bg-current/15" />
                  <div className="h-3 w-32 rounded-full bg-current/20" />
                  <div className="grid gap-3 pt-4">
                    <div className="h-20 rounded-[1.25rem] bg-current/10" />
                    <div className="h-20 rounded-[1.25rem] bg-current/10" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="px-6 py-14 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl rounded-[2.5rem] border border-slate-200 bg-slate-950 px-6 py-10 text-white shadow-[0_30px_80px_rgba(15,23,42,0.16)] sm:px-8 lg:px-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">Pricing</p>
            <h2 className="font-display text-4xl sm:text-5xl">Start free. Upgrade when the page starts working for you.</h2>
            <p className="text-base leading-8 text-slate-300">
              The free plan is intentionally generous enough to get launched. Pro removes the constraints when you need more reach.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {pricingTiers.map((tier) => (
              <article
                key={tier.name}
                className={cn(
                  "rounded-[2rem] p-8",
                  tier.name === "Pro" ? "bg-white text-slate-900" : "border border-white/10 bg-white/5"
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] opacity-70">{tier.name}</p>
                    <h3 className="mt-3 font-display text-5xl">
                      {tier.price}
                      <span className="text-lg font-medium">/mo</span>
                    </h3>
                  </div>
                  {tier.name === "Pro" ? (
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">
                      Most popular
                    </span>
                  ) : null}
                </div>

                <p className={cn("mt-4 text-sm leading-7", tier.name === "Pro" ? "text-slate-600" : "text-slate-300")}>
                  {tier.description}
                </p>

                <div className="mt-6 space-y-3">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-3 text-sm">
                      <Check className="h-4 w-4" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-14 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 rounded-[2rem] border border-white/60 bg-white/80 px-6 py-8 shadow-soft backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Ready to launch?</p>
            <h2 className="font-display text-3xl text-slate-900">Create a public page that markets you while you sleep.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={primaryHref} className={buttonStyles("primary")}>
              Create your page
            </Link>
            <Link href="#pricing" className={buttonStyles("secondary")}>
              See pricing
            </Link>
          </div>
        </div>
      </section>

      <footer className="px-6 pb-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 border-t border-slate-200 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4" />
              <span>Built for developers, designers, freelancers, indie hackers, and job seekers.</span>
            </div>
            <LegalLinks />
          </div>
          <span>Built with Linkfolio</span>
        </div>
      </footer>
    </main>
  );
}
