import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

import { buttonStyles } from "@/components/shared/button";
import { LegalLinks } from "@/components/shared/legal-links";
import { Logo } from "@/components/shared/logo";
import { absoluteUrl, siteConfig } from "@/lib/site";

type LegalSection = {
  title: string;
  body: ReactNode;
};

type LegalPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  sections: LegalSection[];
};

export function buildLegalMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: absoluteUrl(path)
    }
  };
}

export function LegalPage({ eyebrow, title, description, sections }: LegalPageProps) {
  return (
    <main className="px-6 py-6 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-5xl rounded-[2rem] border border-white/60 bg-white/80 p-4 shadow-soft backdrop-blur sm:p-6">
        <header className="rounded-[2rem] bg-slate-950 px-6 py-5 text-white">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-4">
              <Logo inverted />
              <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white">
                <ArrowLeft className="h-4 w-4" />
                Back to home
              </Link>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-300">
              <p className="font-semibold text-white">{siteConfig.legalBusinessName}</p>
              <a
                href={`mailto:${siteConfig.supportEmail}`}
                className="mt-2 inline-flex items-center gap-2 transition hover:text-white"
              >
                <Mail className="h-4 w-4" />
                {siteConfig.supportEmail}
              </a>
            </div>
          </div>
        </header>

        <section className="px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">{eyebrow}</p>
            <h1 className="font-display text-5xl leading-none text-slate-950 sm:text-6xl">{title}</h1>
            <p className="text-base leading-8 text-slate-600">{description}</p>
            <p className="text-sm font-medium text-slate-500">Effective date: {siteConfig.legalEffectiveDate}</p>
          </div>

          <div className="mt-10 space-y-6">
            {sections.map((section) => (
              <article key={section.title} className="rounded-[2rem] border border-slate-200 bg-slate-50/80 p-6 sm:p-8">
                <h2 className="font-display text-3xl text-slate-950">{section.title}</h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600">{section.body}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="px-4 pb-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Launch your page</p>
              <h2 className="mt-2 font-display text-3xl text-slate-950">Create a public portfolio in minutes.</h2>
            </div>
            <Link href="/signup" className={buttonStyles("primary")}>
              Create your page
            </Link>
          </div>
        </section>

        <footer className="border-t border-slate-200 px-4 py-8 text-sm text-slate-500 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <span>Built with Linkfolio</span>
            <LegalLinks />
          </div>
        </footer>
      </div>
    </main>
  );
}
