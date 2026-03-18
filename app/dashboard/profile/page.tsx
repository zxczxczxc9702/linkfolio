import { redirect } from "next/navigation";

import { ProfileEditor } from "@/components/dashboard/profile-editor";
import { getCurrentPortfolioBundle } from "@/lib/supabase/queries";

export default async function DashboardProfilePage() {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    redirect("/login");
  }

  return <ProfileEditor bundle={bundle} />;
}
