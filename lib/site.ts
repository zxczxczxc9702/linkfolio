const defaultSiteUrl = "http://localhost:3000";

function normalizeSiteUrl(value: string | undefined) {
  if (!value) {
    return defaultSiteUrl;
  }

  try {
    return new URL(value).toString().replace(/\/$/, "");
  } catch {
    return defaultSiteUrl;
  }
}

export const siteConfig = {
  name: "Linkfolio",
  siteUrl: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  legalBusinessName: process.env.NEXT_PUBLIC_LEGAL_BUSINESS_NAME || "Linkfolio",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@linkfolio.app",
  legalEffectiveDate: process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE || "March 17, 2026"
};

export function absoluteUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.siteUrl}${normalizedPath}`;
}
