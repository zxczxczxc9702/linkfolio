import type { TemplateKey } from "@/lib/types";

export const templateOptions: Array<{
  key: TemplateKey;
  label: string;
  blurb: string;
  cardClassName: string;
  pageClassName: string;
  panelClassName: string;
  accentClassName: string;
  mutedClassName: string;
  badgeClassName: string;
  buttonClassName: string;
}> = [
  {
    key: "minimal",
    label: "Minimal",
    blurb: "Clean and editorial. Best for consultants and job seekers.",
    cardClassName:
      "border border-slate-200 bg-white text-slate-900 shadow-soft",
    pageClassName: "bg-white text-slate-900",
    panelClassName: "border border-slate-200 bg-white/80",
    accentClassName: "text-slate-900",
    mutedClassName: "text-slate-600",
    badgeClassName: "bg-slate-100 text-slate-700",
    buttonClassName: "bg-slate-900 text-white hover:bg-slate-800"
  },
  {
    key: "developer",
    label: "Developer",
    blurb: "Dark, technical, and built for shipping-focused makers.",
    cardClassName:
      "border border-cyan-500/20 bg-slate-950 text-slate-100 shadow-[0_20px_60px_rgba(8,145,178,0.18)]",
    pageClassName: "bg-slate-950 text-slate-100",
    panelClassName: "border border-cyan-400/20 bg-slate-900/80",
    accentClassName: "text-cyan-300",
    mutedClassName: "text-slate-400",
    badgeClassName: "bg-cyan-500/10 text-cyan-300",
    buttonClassName: "bg-cyan-400 text-slate-950 hover:bg-cyan-300"
  },
  {
    key: "designer",
    label: "Designer",
    blurb: "Soft color, bolder contrast, and more visual warmth.",
    cardClassName:
      "border border-orange-200 bg-[#fff7ed] text-zinc-900 shadow-[0_20px_60px_rgba(251,146,60,0.16)]",
    pageClassName: "bg-[#fff7ed] text-zinc-900",
    panelClassName: "border border-orange-200 bg-white/75",
    accentClassName: "text-orange-600",
    mutedClassName: "text-zinc-600",
    badgeClassName: "bg-orange-100 text-orange-700",
    buttonClassName: "bg-orange-500 text-white hover:bg-orange-400"
  }
];

export function getTemplateTheme(template: TemplateKey) {
  return templateOptions.find((option) => option.key === template) || templateOptions[0];
}
