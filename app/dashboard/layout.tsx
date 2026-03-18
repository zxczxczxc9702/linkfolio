import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { getCurrentPortfolioBundle } from "@/lib/supabase/queries";
import { formatPublicUrl } from "@/lib/utils";

export default async function DashboardLayout({
  children
}: {
  children: ReactNode;
}) {
  const bundle = await getCurrentPortfolioBundle();

  if (!bundle) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen px-6 py-6 sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[300px_1fr]">
        <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
          <DashboardSidebar
            publicUrl={formatPublicUrl(
              bundle.user.username,
              bundle.user.plan === "pro" ? bundle.user.custom_domain : null
            )}
            username={bundle.user.username}
          />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
