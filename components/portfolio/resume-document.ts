import type { PortfolioBundle } from "@/lib/types";
import { socialLinkEntries } from "@/lib/utils";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderResumeHtml(bundle: PortfolioBundle) {
  const socialLinks = socialLinkEntries(bundle.profile.social_links);
  const projectMarkup = bundle.projects.length
    ? bundle.projects
        .map((project) => {
          return `
            <article class="project">
              <div class="project-title">
                <span>${escapeHtml(project.title)}</span>
                <span>${escapeHtml(project.link || "")}</span>
              </div>
              <p class="project-description">
                ${escapeHtml(project.description || "Project details are available on the public Linkfolio page.")}
              </p>
            </article>
          `;
        })
        .join("")
    : `
      <article class="project">
        <div class="project-title">
          <span>No projects published yet</span>
        </div>
        <p class="project-description">
          This resume was generated before any portfolio projects were added.
        </p>
      </article>
    `;

  const socialMarkup = socialLinks.length
    ? `
      <section class="section">
        <h2 class="section-title">Social Links</h2>
        <div class="social-list">
          ${socialLinks
            .map(
              ([key, value]) =>
                `<span class="social-item">${escapeHtml(key)}: ${escapeHtml(value || "")}</span>`
            )
            .join("")}
        </div>
      </section>
    `
    : "";

  return `<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(bundle.profile.name || bundle.user.username)} Resume</title>
        <style>
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 48px;
            color: #0f172a;
            font-family: Arial, Helvetica, sans-serif;
            background: #ffffff;
          }
          h1, h2, h3, p { margin: 0; }
          .page { width: 100%; }
          .header { display: flex; justify-content: space-between; gap: 24px; border-bottom: 2px solid #e2e8f0; padding-bottom: 24px; }
          .title { font-size: 34px; font-weight: 700; letter-spacing: -0.04em; }
          .subtitle { margin-top: 8px; color: #0f766e; font-size: 16px; font-weight: 600; }
          .bio { margin-top: 16px; max-width: 560px; color: #334155; line-height: 1.7; font-size: 14px; }
          .meta { min-width: 220px; font-size: 12px; color: #475569; }
          .meta-item { margin-bottom: 8px; }
          .section { margin-top: 32px; }
          .section-title { font-size: 12px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #64748b; }
          .projects { display: grid; gap: 18px; margin-top: 18px; }
          .project { border: 1px solid #e2e8f0; border-radius: 18px; padding: 18px 20px; }
          .project-title { display: flex; justify-content: space-between; gap: 16px; font-size: 18px; font-weight: 700; }
          .project-description { margin-top: 10px; color: #334155; font-size: 14px; line-height: 1.7; }
          .social-list { margin-top: 18px; display: flex; flex-wrap: wrap; gap: 10px; }
          .social-item { border: 1px solid #cbd5e1; border-radius: 999px; padding: 6px 12px; font-size: 12px; }
        </style>
      </head>
      <body>
        <main class="page">
          <section class="header">
            <div>
              <h1 class="title">${escapeHtml(bundle.profile.name || bundle.user.username)}</h1>
              <p class="subtitle">${escapeHtml(bundle.profile.job_title || "Portfolio owner")}</p>
              <p class="bio">${escapeHtml(bundle.profile.bio || "Public resume generated from Linkfolio.")}</p>
            </div>

            <div class="meta">
              <div class="meta-item">${escapeHtml(bundle.user.email)}</div>
              <div class="meta-item">/${escapeHtml(bundle.user.username)}</div>
              <div class="meta-item">Generated with Linkfolio</div>
            </div>
          </section>

          ${socialMarkup}

          <section class="section">
            <h2 class="section-title">Projects</h2>
            <div class="projects">
              ${projectMarkup}
            </div>
          </section>
        </main>
      </body>
    </html>`;
}
