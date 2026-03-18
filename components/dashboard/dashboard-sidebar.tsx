"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { buttonStyles } from "@/components/shared/button";
import { Logo } from "@/components/shared/logo";
import { SignOutButton } from "@/components/shared/sign-out-button";
import { cn } from "@/lib/utils";

type DashboardSidebarProps = {
  publicUrl: string;
  username: string;
};

const navItems = [
  { href: "/dashboard/profile", label: "Edit profile" },
  { href: "/dashboard/projects", label: "Projects" },
  { href: "/dashboard/settings", label: "Settings" }
];

export function DashboardSidebar({ publicUrl, username }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full flex-col justify-between rounded-[2rem] border border-white/60 bg-white/90 p-6 shadow-soft backdrop-blur">
      <div className="space-y-8">
        <Logo />
        <div className="space-y-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="rounded-3xl bg-slate-950 p-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Public page</p>
          <p className="mt-2 font-display text-2xl">/{username}</p>
          <a href={publicUrl} className={cn(buttonStyles("light"), "mt-4 w-full")}>
            Open portfolio
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-xs text-slate-500">
          Linkfolio keeps every public page branded to drive the growth loop.
        </p>
        <SignOutButton />
      </div>
    </aside>
  );
}
