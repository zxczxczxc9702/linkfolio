import Link from "next/link";
import Script from "next/script";

import { buttonStyles } from "@/components/shared/button";
import { LegalLinks } from "@/components/shared/legal-links";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/lib/site";
import { getTemplateTheme } from "@/lib/templates/themes";
import type { PortfolioBundle, ProjectRecord, SocialLinks } from "@/lib/types";
import { cn, socialLinkEntries } from "@/lib/utils";

type PublicPortfolioProps = {
  bundle: PortfolioBundle;
  resumeUrl?: string | null;
};

function SocialButtons({
  links,
  className
}: {
  links: SocialLinks;
  className?: string;
}) {
  const entries = socialLinkEntries(links);

  if (!entries.length) {
    return null;
  }

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {entries.map(([key, value]) => (
        <a
          key={key}
          href={value}
          target="_blank"
          rel="noreferrer"
          className="inline-flex rounded-full border border-current/15 px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5"
        >
          {key}
        </a>
      ))}
    </div>
  );
}

function ProjectGrid({
  projects,
  panelClassName,
  accentClassName,
  mutedClassName
}: {
  projects: ProjectRecord[];
  panelClassName: string;
  accentClassName: string;
  mutedClassName: string;
}) {
  if (!projects.length) {
    return (
      <div className={cn("rounded-[2rem] p-10 text-center", panelClassName)}>
        <p className={cn("font-display text-2xl", accentClassName)}>Projects coming soon</p>
        <p className={cn("mt-2 text-sm", mutedClassName)}>
          This portfolio is live. The next projects will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {projects.map((project) => (
        <article key={project.id} className={cn("overflow-hidden rounded-[2rem] p-6", panelClassName)}>
          {project.image ? (
            <div className="mb-5 overflow-hidden rounded-[1.5rem]">
              <img src={project.image} alt={project.title} className="h-52 w-full object-cover" />
            </div>
          ) : null}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <h3 className={cn("font-display text-2xl", accentClassName)}>{project.title}</h3>
              {project.link ? (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className={cn("text-sm font-semibold underline underline-offset-4", accentClassName)}
                >
                  Visit
                </a>
              ) : null}
            </div>
            <p className={cn("text-sm leading-7", mutedClassName)}>{project.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function PortfolioAnalytics({
  googleTagId,
  plausibleDomain
}: {
  googleTagId: string | null;
  plausibleDomain: string | null;
}) {
  if (!googleTagId && !plausibleDomain) {
    return null;
  }

  return (
    <>
      {googleTagId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${googleTagId}`}
            strategy="afterInteractive"
          />
          <Script id="linkfolio-google-tag" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){window.dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${googleTagId}');`}
          </Script>
        </>
      ) : null}

      {plausibleDomain ? (
        <Script
          data-domain={plausibleDomain}
          defer
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
      ) : null}
    </>
  );
}

function MinimalPortfolio({ bundle, resumeUrl }: PublicPortfolioProps) {
  const theme = getTemplateTheme("minimal");

  return (
    <div className={cn("min-h-screen", theme.pageClassName)}>
      <div className="mx-auto max-w-6xl px-6 py-8 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between border-b border-slate-200 pb-6">
          <Logo href={siteConfig.siteUrl} />
          {resumeUrl ? (
            <a href={resumeUrl} className={buttonStyles("primary")}>
              Download resume
            </a>
          ) : null}
        </header>

        <main className="grid gap-16 py-16 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="space-y-8">
            <div className="space-y-5">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-[2rem] bg-slate-100">
                {bundle.profile.avatar ? (
                  <img src={bundle.profile.avatar} alt={bundle.profile.name || bundle.user.username} className="h-full w-full object-cover" />
                ) : (
                  <span className="font-display text-4xl text-slate-500">
                    {(bundle.profile.name || bundle.user.username).slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="space-y-3">
                <p className={cn("text-xs font-semibold uppercase tracking-[0.2em]", theme.mutedClassName)}>
                  {bundle.user.username}
                </p>
                <h1 className="font-display text-5xl leading-none text-slate-900">
                  {bundle.profile.name || bundle.user.username}
                </h1>
                <p className="text-lg text-slate-600">{bundle.profile.job_title}</p>
                <p className="max-w-xl text-base leading-8 text-slate-700">{bundle.profile.bio}</p>
              </div>
            </div>

            <SocialButtons links={bundle.profile.social_links} />
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl text-slate-900">Projects</h2>
              <span className={cn("rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]", theme.badgeClassName)}>
                {bundle.projects.length} featured
              </span>
            </div>
            <ProjectGrid
              projects={bundle.projects}
              panelClassName={theme.panelClassName}
              accentClassName={theme.accentClassName}
              mutedClassName={theme.mutedClassName}
            />
          </section>
        </main>

        <footer className="border-t border-slate-200 py-8 text-sm text-slate-500">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href={siteConfig.siteUrl} className="font-semibold text-slate-900">
              Built with Linkfolio
            </Link>
            <LegalLinks />
          </div>
        </footer>
      </div>
    </div>
  );
}

function DeveloperPortfolio({ bundle, resumeUrl }: PublicPortfolioProps) {
  const theme = getTemplateTheme("developer");

  return (
    <div className={cn("min-h-screen", theme.pageClassName)}>
      <div className="mx-auto max-w-6xl px-6 py-8 sm:px-8 lg:px-12">
        <header className="flex flex-col gap-5 rounded-[2rem] border border-cyan-400/20 bg-slate-900/70 p-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo href={siteConfig.siteUrl} inverted />
          <div className="flex flex-wrap gap-3">
            <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">template://developer</span>
            {resumeUrl ? (
              <a href={resumeUrl} className={buttonStyles("secondary")}>
                Download resume
              </a>
            ) : null}
          </div>
        </header>

        <main className="py-12">
          <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className={cn("rounded-[2rem] p-8", theme.panelClassName)}>
              <p className={cn("font-mono text-xs uppercase tracking-[0.2em]", theme.accentClassName)}>
                /users/{bundle.user.username}
              </p>
              <h1 className="mt-5 font-display text-5xl leading-none">
                {bundle.profile.name || bundle.user.username}
              </h1>
              <p className={cn("mt-4 text-xl", theme.accentClassName)}>{bundle.profile.job_title}</p>
              <p className={cn("mt-6 max-w-2xl text-base leading-8", theme.mutedClassName)}>{bundle.profile.bio}</p>
            </div>

            <div className={cn("rounded-[2rem] p-8", theme.panelClassName)}>
              <div className="mb-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-[2rem] bg-slate-800">
                {bundle.profile.avatar ? (
                  <img src={bundle.profile.avatar} alt={bundle.profile.name || bundle.user.username} className="h-full w-full object-cover" />
                ) : (
                  <span className="font-display text-4xl text-slate-500">
                    {(bundle.profile.name || bundle.user.username).slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>
              <p className="font-mono text-sm text-slate-400">socials.json</p>
              <SocialButtons links={bundle.profile.social_links} className="mt-4" />
            </div>
          </section>

          <section className="mt-12 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl">Featured builds</h2>
              <span className={cn("rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]", theme.badgeClassName)}>
                {bundle.projects.length} entries
              </span>
            </div>
            <ProjectGrid
              projects={bundle.projects}
              panelClassName={theme.panelClassName}
              accentClassName={theme.accentClassName}
              mutedClassName={theme.mutedClassName}
            />
          </section>
        </main>

        <footer className="border-t border-cyan-400/10 py-8 text-sm text-slate-400">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href={siteConfig.siteUrl} className="font-semibold text-cyan-300">
              Built with Linkfolio
            </Link>
            <LegalLinks linkClassName="hover:text-cyan-300" />
          </div>
        </footer>
      </div>
    </div>
  );
}

function DesignerPortfolio({ bundle, resumeUrl }: PublicPortfolioProps) {
  const theme = getTemplateTheme("designer");

  return (
    <div className={cn("min-h-screen", theme.pageClassName)}>
      <div className="mx-auto max-w-6xl px-6 py-8 sm:px-8 lg:px-12">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <Logo href={siteConfig.siteUrl} />
          <div className="flex flex-wrap gap-3">
            <span className={cn("rounded-full px-4 py-2 text-sm font-semibold", theme.badgeClassName)}>
              designer template
            </span>
            {resumeUrl ? (
              <a href={resumeUrl} className={buttonStyles("primary")}>
                Download resume
              </a>
            ) : null}
          </div>
        </header>

        <main className="py-14">
          <section className={cn("overflow-hidden rounded-[2.5rem] p-8 sm:p-10", theme.panelClassName)}>
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div className="space-y-6">
                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[2.25rem] bg-white shadow-soft">
                  {bundle.profile.avatar ? (
                    <img src={bundle.profile.avatar} alt={bundle.profile.name || bundle.user.username} className="h-full w-full object-cover" />
                  ) : (
                    <span className="font-display text-5xl text-zinc-500">
                      {(bundle.profile.name || bundle.user.username).slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
                <SocialButtons links={bundle.profile.social_links} />
              </div>

              <div className="space-y-5">
                <p className={cn("text-xs font-semibold uppercase tracking-[0.25em]", theme.accentClassName)}>
                  creative portfolio
                </p>
                <h1 className="font-display text-5xl leading-none">
                  {bundle.profile.name || bundle.user.username}
                </h1>
                <p className={cn("text-xl", theme.accentClassName)}>{bundle.profile.job_title}</p>
                <p className={cn("max-w-2xl text-base leading-8", theme.mutedClassName)}>{bundle.profile.bio}</p>
              </div>
            </div>
          </section>

          <section className="mt-12 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl">Selected work</h2>
              <span className={cn("rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]", theme.badgeClassName)}>
                {bundle.projects.length} projects
              </span>
            </div>
            <ProjectGrid
              projects={bundle.projects}
              panelClassName={theme.panelClassName}
              accentClassName={theme.accentClassName}
              mutedClassName={theme.mutedClassName}
            />
          </section>
        </main>

        <footer className="py-8 text-sm text-zinc-500">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href={siteConfig.siteUrl} className="font-semibold text-zinc-900">
              Built with Linkfolio
            </Link>
            <LegalLinks linkClassName="hover:text-zinc-900" />
          </div>
        </footer>
      </div>
    </div>
  );
}

export function PublicPortfolio({ bundle, resumeUrl = null }: PublicPortfolioProps) {
  const analytics =
    bundle.user.plan === "pro" ? (
      <PortfolioAnalytics
        googleTagId={bundle.user.analytics_google_tag_id}
        plausibleDomain={bundle.user.analytics_plausible_domain}
      />
    ) : null;

  if (bundle.profile.template === "developer") {
    return (
      <>
        {analytics}
        <DeveloperPortfolio bundle={bundle} resumeUrl={resumeUrl} />
      </>
    );
  }

  if (bundle.profile.template === "designer") {
    return (
      <>
        {analytics}
        <DesignerPortfolio bundle={bundle} resumeUrl={resumeUrl} />
      </>
    );
  }

  return (
    <>
      {analytics}
      <MinimalPortfolio bundle={bundle} resumeUrl={resumeUrl} />
    </>
  );
}
