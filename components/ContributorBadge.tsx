import { Award, Gem, GitPullRequest, Sparkles } from "lucide-react";

const tiers = [
  { min: 1500, label: "maintainer", icon: Gem, className: "border-gold/40 bg-gold/10 text-gold" },
  { min: 650, label: "core", icon: Award, className: "border-sky/40 bg-sky/10 text-sky" },
  { min: 120, label: "contributor", icon: GitPullRequest, className: "border-mint/40 bg-mint/10 text-mint" },
  { min: 0, label: "first-timer", icon: Sparkles, className: "border-white/20 bg-white/10 text-slate-200" }
];

export function ContributorBadge({ reputation }: { reputation: number }) {
  const tier = tiers.find((candidate) => reputation >= candidate.min) ?? tiers[tiers.length - 1];
  const Icon = tier.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${tier.className}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {tier.label}
    </span>
  );
}
