import { Search, SlidersHorizontal } from "lucide-react";
import { ProjectCard } from "@/components/ProjectCard";
import { getExploreProjects } from "@/lib/projects";

const tags = ["TypeScript", "React", "Next.js", "Python", "Go", "Rust"];
const difficulties = ["beginner", "intermediate", "advanced"];

export default async function ExplorePage({
  searchParams
}: {
  searchParams: { q?: string; tag?: string; difficulty?: string; goodFirst?: string };
}) {
  const projects = await getExploreProjects(searchParams);

  return (
    <section className="mx-auto max-w-7xl px-5 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Explore Projects</h1>
        <p className="mt-2 text-slate-400">Search by project, stack, difficulty, or good first issue status.</p>
      </div>

      <form className="mb-8 grid gap-3 rounded-md border border-white/10 bg-panel/80 p-4 lg:grid-cols-[1fr_220px_220px_auto]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
          <input
            name="q"
            defaultValue={searchParams.q}
            placeholder="Search projects"
            className="h-11 w-full rounded-md border border-white/10 bg-ink pl-10 pr-3 text-sm text-white outline-none focus:border-mint"
          />
        </label>
        <select name="tag" defaultValue={searchParams.tag ?? ""} className="h-11 rounded-md border border-white/10 bg-ink px-3 text-sm text-white outline-none focus:border-mint">
          <option value="">All stacks</option>
          {tags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
        </select>
        <select name="difficulty" defaultValue={searchParams.difficulty ?? ""} className="h-11 rounded-md border border-white/10 bg-ink px-3 text-sm text-white outline-none focus:border-mint">
          <option value="">All difficulty</option>
          {difficulties.map((difficulty) => <option key={difficulty} value={difficulty}>{difficulty}</option>)}
        </select>
        <div className="flex items-center gap-3">
          <label className="flex h-11 items-center gap-2 rounded-md border border-white/10 bg-ink px-3 text-sm text-slate-300">
            <input name="goodFirst" value="true" type="checkbox" defaultChecked={searchParams.goodFirst === "true"} className="h-4 w-4 accent-mint" />
            good first
          </label>
          <button className="inline-flex h-11 items-center gap-2 rounded-md bg-mint px-4 text-sm font-bold text-ink hover:bg-mint/90">
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            Filter
          </button>
        </div>
      </form>

      {projects.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-white/15 p-10 text-center text-slate-400">
          No projects match those filters yet.
        </div>
      )}
    </section>
  );
}
