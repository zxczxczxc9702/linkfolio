import { NextResponse } from "next/server";

import { getCurrentPortfolioBundle, updateProfileForCurrentUser } from "@/lib/supabase/queries";

export async function GET() {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(bundle);
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const bundle = await updateProfileForCurrentUser({
      username: body.username ?? "",
      name: body.name ?? "",
      jobTitle: body.jobTitle ?? "",
      bio: body.bio ?? "",
      avatar: body.avatar ?? "",
      template: body.template ?? "minimal",
      socialLinks: body.socialLinks ?? {}
    });

    return NextResponse.json(bundle);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to update profile."
      },
      { status: 400 }
    );
  }
}
