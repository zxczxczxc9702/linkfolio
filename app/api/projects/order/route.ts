import { NextResponse } from "next/server";

import { reorderProjectsForCurrentUser } from "@/lib/supabase/queries";

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const bundle = await reorderProjectsForCurrentUser(
      Array.isArray(body.projectIds) ? body.projectIds : []
    );

    return NextResponse.json(bundle);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to reorder projects."
      },
      { status: 400 }
    );
  }
}
