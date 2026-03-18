import Link from "next/link";

import { buttonStyles } from "@/components/shared/button";
import { Logo } from "@/components/shared/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-8">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/60 bg-white/90 p-10 text-center shadow-soft backdrop-blur">
        <Logo className="justify-center" />
        <div className="mt-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">404</p>
          <h1 className="font-display text-5xl text-slate-950">Portfolio not found</h1>
          <p className="text-base leading-8 text-slate-600">
            The public page you requested does not exist or has not been published yet.
          </p>
        </div>
        <Link href="/" className={`${buttonStyles("primary")} mt-8`}>
          Go home
        </Link>
      </div>
    </main>
  );
}
