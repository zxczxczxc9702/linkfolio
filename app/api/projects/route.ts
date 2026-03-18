import { NextResponse } from "next/server";

import {
  createProjectForCurrentUser,
  deleteProjectForCurrentUser,
  getCurrentPortfolioBundle,
  updateProjectForCurrentUser
} from "@/lib/supabase/queries";

export async function GET() {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(bundle.projects);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const bundle = await createProjectForCurrentUser({
      title: body.title ?? "",
      description: body.description ?? "",
      image: body.image ?? "",
      link: body.link ?? ""
    });

    return NextResponse.json(bundle);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to create project."
      },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const bundle = await updateProjectForCurrentUser({
      id: body.id ?? "",
      title: body.title ?? "",
      description: body.description ?? "",
      image: body.image ?? "",
      link: body.link ?? ""
    });

    return NextResponse.json(bundle);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to update project."
      },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("id");

    if (!projectId) {
      return NextResponse.json({ error: "Project id is required." }, { status: 400 });
    }

    const bundle = await deleteProjectForCurrentUser(projectId);
    return NextResponse.json(bundle);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to delete project."
      },
      { status: 400 }
    );
  }
}
