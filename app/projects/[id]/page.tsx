import Link from "next/link";
import { ExternalLink, Github, Star } from "lucide-react";
import { IssueCard } from "@/components/IssueCard";
import { JoinProjectButton } from "@/components/JoinProjectButton";
import { SkillTag } from "@/components/SkillTag";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fetchGitHubRepoSnapshot } from "@/lib/github";
import type { Issue, Project } from "@/lib/types";

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return <EmptyState message="Connect Supabase to load project details." />;
  }

  const { data: project } = await supabase.from("projects").select("*").eq("id", params.id).maybeSingle();
  if (!project) return <EmptyState message="Project not found." />;

  const typedProject = project as Project;
  const snapshot = await fetchGitHubRepoSnapshot(typedProject.github_url).catch(() => null);
  const mergedTags = Array.from(new Set([...(snapshot?.language ? [snapshot.language] : []), ...typedProject.tech_tags]));

  if (snapshot && (snapshot.stars !== typedProject.repo_stars || snapshot.description !== typedProject.description)) {
    const admin = createSupabaseAdminClient();
    await (admin ?? supabase)
      .from("projects")
      .update({
        repo_stars: snapshot.stars,
        description: snapshot.description,
        tech_tags: mergedTags
      })
      .eq("id", typedProject.id);
  }

  const { data: issues } = await supabase
    .from("issues")
    .select("*")
    .eq("project_id", typedProject.id)
    .eq("status", "open")
    .order("is_good_first_issue", { ascending: false })
    .returns<Issue[]>();

  return (
    <section className="mx-auto max-w-7xl px-5 py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-4xl font-black tracking-tight text-white">{snapshot?.name ?? typedProject.name}</h1>
              <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">{snapshot?.description ?? typedProject.description}</p>
            </div>
            <JoinProjectButton projectId={typedProject.id} />
          </div>

          <div className="mb-8 flex flex-wrap gap-2">
            {mergedTags.map((tag) => <SkillTag key={tag} label={tag} />)}
          </div>

          <div className="rounded-md border border-white/10 bg-panel/80 p-5">
            <h2 className="text-xl font-bold text-white">README Summary</h2>
            <p className="mt-3 leading-7 text-slate-400">
              Forkyard refreshes repository metadata from GitHub on this page. Add README summarization later with a GitHub contents fetch and an LLM summary pipeline.
            </p>
          </div>

          <div className="mt-8">
            <h2 className="mb-4 text-xl font-bold text-white">Open Issues</h2>
            <div className="grid gap-3">
              {(issues ?? []).length ? (issues ?? []).map((issue) => <IssueCard key={issue.id} issue={issue} />) : (
                <div className="rounded-md border border-dashed border-white/15 p-8 text-center text-slate-400">No open issues listed yet.</div>
              )}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-md border border-white/10 bg-panel/80 p-5">
          <h2 className="font-bold text-white">Repository</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-gold" aria-hidden />
              {(snapshot?.stars ?? typedProject.repo_stars).toLocaleString()} stars
            </div>
            <Link href={typedProject.github_url} className="flex items-center gap-2 text-mint hover:text-mint/80">
              <Github className="h-4 w-4" aria-hidden />
              GitHub repo
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <section className="mx-auto max-w-4xl px-5 py-20">
      <div className="rounded-md border border-dashed border-white/15 p-10 text-center text-slate-400">{message}</div>
    </section>
  );
}
