import Link from "next/link";
import { ArrowRight, Code2, GitBranch, Users } from "lucide-react";
import { GitHubSignInButton } from "@/components/GitHubSignInButton";
import { ProjectCard } from "@/components/ProjectCard";
import { getProjectsWithIssueCounts } from "@/lib/projects";
import { getSessionProfile } from "@/lib/auth";

export default async function HomePage() {
  const [projects, profile] = await Promise.all([getProjectsWithIssueCounts(), getSessionProfile()]);
  const featured = projects.sort((a, b) => b.repo_stars - a.repo_stars).slice(0, 3);

  return (
    <div>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
        <div>
          <p className="mb-4 inline-flex rounded-md border border-mint/30 bg-mint/10 px-3 py-1 text-sm font-semibold text-mint">
            Open source collaboration marketplace
          </p>
          <h1 className="max-w-3xl text-5xl font-black tracking-tight text-white sm:text-6xl">
            Forkyard
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Discover high-signal projects, match your skills to open issues, and help maintainers find contributors who are ready to ship.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {profile ? (
              <Link href="/explore" className="inline-flex items-center gap-2 rounded-md bg-mint px-4 py-2.5 text-sm font-bold text-ink hover:bg-mint/90">
                Explore projects
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : (
              <GitHubSignInButton />
            )}
            <Link href="/dashboard" className="rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              List a project
            </Link>
          </div>
        </div>
        <div className="grid gap-3 rounded-md border border-white/10 bg-white/[0.04] p-4">
          {[
            { icon: Code2, label: "Skill-ranked discovery", value: "Match tech stacks to contributor profiles" },
            { icon: GitBranch, label: "Issue marketplace", value: "Surface bounties and good first issues" },
            { icon: Users, label: "Maintainer dashboard", value: "Track projects, issues, and contributors" }
          ].map((item) => (
            <div key={item.label} className="flex gap-4 rounded-md bg-ink/60 p-4">
              <item.icon className="mt-1 h-5 w-5 text-mint" aria-hidden />
              <div>
                <h2 className="font-semibold text-white">{item.label}</h2>
                <p className="mt-1 text-sm text-slate-400">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Featured Projects</h2>
            <p className="mt-2 text-sm text-slate-400">Ranked by GitHub stars once projects are listed.</p>
          </div>
          <Link href="/explore" className="text-sm font-semibold text-mint hover:text-mint/80">View all</Link>
        </div>
        {featured.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {featured.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-white/15 p-10 text-center text-slate-400">
            Add Supabase credentials and list the first Forkyard project from the dashboard.
          </div>
        )}
      </section>
    </div>
  );
}
