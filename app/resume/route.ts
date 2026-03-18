import { headers } from "next/headers";

import { buildResumePdfResponse } from "@/lib/resume";
import { getPortfolioByCustomDomain } from "@/lib/supabase/queries";
import { getRequestHostname } from "@/lib/utils";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  const requestHeaders = await headers();
  const hostname = getRequestHostname(requestHeaders);
  const bundle = await getPortfolioByCustomDomain(hostname);

  if (!bundle) {
    return new Response("Portfolio not found.", { status: 404 });
  }

  return buildResumePdfResponse(bundle);
}
