import { CircleDollarSign } from "lucide-react";
import type { Issue } from "@/lib/types";

const difficultyClasses = {
  beginner: "border-mint/40 bg-mint/10 text-mint",
  intermediate: "border-sky/40 bg-sky/10 text-sky",
  advanced: "border-rose-300/40 bg-rose-300/10 text-rose-200"
};

export function IssueCard({ issue }: { issue: Issue }) {
  return (
    <article className="rounded-md border border-white/10 bg-white/[0.04] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-white">{issue.title}</h3>
          {issue.description ? <p className="mt-2 line-clamp-2 text-sm text-slate-400">{issue.description}</p> : null}
        </div>
        <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${difficultyClasses[issue.difficulty_level]}`}>
          {issue.difficulty_level}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
        {issue.is_good_first_issue ? <span className="rounded-md bg-white/10 px-2 py-1">good first issue</span> : null}
        {issue.bounty_amount ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-gold">
            <CircleDollarSign className="h-3.5 w-3.5" aria-hidden />
            ${issue.bounty_amount}
          </span>
        ) : null}
      </div>
    </article>
  );
}
