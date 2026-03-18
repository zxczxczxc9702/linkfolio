import Link from "next/link";

import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  href?: string;
  inverted?: boolean;
};

export function Logo({ className, href = "/", inverted = false }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-3 font-display text-lg font-semibold", className)}
    >
      <span
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-2xl border text-sm font-bold",
          inverted
            ? "border-white/20 bg-white/10 text-white"
            : "border-slate-200 bg-white text-slate-900"
        )}
      >
        LF
      </span>
      <span className={inverted ? "text-white" : "text-slate-900"}>Linkfolio</span>
    </Link>
  );
}
