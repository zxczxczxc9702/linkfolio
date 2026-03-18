import { redirect } from "next/navigation";

import { ProjectsManager } from "@/components/dashboard/projects-manager";
import { getCurrentPortfolioBundle } from "@/lib/supabase/queries";

export default async function DashboardProjectsPage() {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    redirect("/login");
  }

  return <ProjectsManager bundle={bundle} />;
}
