import Link from "next/link";

import { cn } from "@/lib/utils";

const legalLinks = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refund policy" }
];

type LegalLinksProps = {
  className?: string;
  linkClassName?: string;
};

export function LegalLinks({ className, linkClassName }: LegalLinksProps) {
  return (
    <nav aria-label="Legal" className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}>
      {legalLinks.map((item) => (
        <Link key={item.href} href={item.href} className={cn("transition-colors hover:text-slate-900", linkClassName)}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
