import { redirect } from "next/navigation";

import { SettingsPanel } from "@/components/dashboard/settings-panel";
import { getCurrentPortfolioBundle } from "@/lib/supabase/queries";

export default async function DashboardSettingsPage() {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    redirect("/login");
  }

  return <SettingsPanel bundle={bundle} />;
}
