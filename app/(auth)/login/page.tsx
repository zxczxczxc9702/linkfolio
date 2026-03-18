import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/shared/logo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function LoginPage() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-8">
      <div className="grid w-full max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="space-y-6">
          <Logo />
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Sign in</p>
            <h1 className="font-display text-5xl text-slate-950 sm:text-6xl">Manage your public portfolio from one dashboard.</h1>
            <p className="max-w-xl text-base leading-8 text-slate-600">
              Update your profile, swap templates, add projects, and publish the latest version without leaving the browser.
            </p>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <AuthForm mode="login" />
        </div>
      </div>
    </main>
  );
}
