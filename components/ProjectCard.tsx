import Link from "next/link";
import { GitPullRequest, Star } from "lucide-react";
import type { ProjectWithMeta } from "@/lib/types";
import { SkillTag } from "@/components/SkillTag";

export function ProjectCard({ project }: { project: ProjectWithMeta }) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block rounded-md border border-white/10 bg-panel/80 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-mint/40 hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white group-hover:text-mint">{project.name}</h3>
          {project.description ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">{project.description}</p> : null}
        </div>
        {typeof project.match_score === "number" && project.match_score > 0 ? (
          <span className="rounded-md bg-mint/10 px-2 py-1 text-xs font-semibold text-mint">
            {project.match_score} match
          </span>
        ) : null}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {project.tech_tags.slice(0, 4).map((tag) => (
          <SkillTag key={tag} label={tag} />
        ))}
      </div>
      <div className="mt-5 flex items-center gap-4 text-sm text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Star className="h-4 w-4 text-gold" aria-hidden />
          {project.repo_stars.toLocaleString()}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <GitPullRequest className="h-4 w-4 text-sky" aria-hidden />
          {project.open_issue_count} open
        </span>
      </div>
    </Link>
  );
}
