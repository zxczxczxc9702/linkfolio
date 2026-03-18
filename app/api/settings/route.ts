import { NextResponse } from "next/server";

import { getCurrentPortfolioBundle, updateSiteSettingsForCurrentUser } from "@/lib/supabase/queries";

export async function GET() {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(bundle.user);
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const bundle = await updateSiteSettingsForCurrentUser({
      customDomain: body.customDomain ?? "",
      googleTagId: body.googleTagId ?? "",
      plausibleDomain: body.plausibleDomain ?? ""
    });

    return NextResponse.json(bundle);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to update site settings."
      },
      { status: 400 }
    );
  }
}
