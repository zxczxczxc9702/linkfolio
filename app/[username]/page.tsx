import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicPortfolio } from "@/components/portfolio/public-portfolio";
import { getPortfolioByUsername } from "@/lib/supabase/queries";
import { formatPublicUrl, formatResumeUrl } from "@/lib/utils";

type PublicPortfolioPageProps = {
  params: Promise<{
    username: string;
  }>;
};

export async function generateMetadata({
  params
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { username } = await params;
  const bundle = await getPortfolioByUsername(username);

  if (!bundle) {
    return {
      title: "Portfolio not found | Linkfolio"
    };
  }

  const activeCustomDomain = bundle.user.plan === "pro" ? bundle.user.custom_domain : null;

  return {
    title: `${bundle.profile.name || bundle.user.username} | Linkfolio`,
    description: bundle.profile.bio || `${bundle.profile.name || bundle.user.username}'s public portfolio`,
    alternates: {
      canonical: formatPublicUrl(bundle.user.username, activeCustomDomain)
    }
  };
}

export default async function PublicPortfolioPage({ params }: PublicPortfolioPageProps) {
  const { username } = await params;
  const bundle = await getPortfolioByUsername(username);

  if (!bundle) {
    notFound();
  }

  const activeCustomDomain = bundle.user.plan === "pro" ? bundle.user.custom_domain : null;
  const resumeUrl = bundle.user.plan === "pro" ? formatResumeUrl(bundle.user.username, activeCustomDomain) : null;

  return <PublicPortfolio bundle={bundle} resumeUrl={resumeUrl} />;
}
