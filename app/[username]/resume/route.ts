import { buildResumePdfResponse } from "@/lib/resume";
import { getPortfolioByUsername } from "@/lib/supabase/queries";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const bundle = await getPortfolioByUsername(username);

  if (!bundle) {
    return new Response("Portfolio not found.", { status: 404 });
  }

  return buildResumePdfResponse(bundle);
}
