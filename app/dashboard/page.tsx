import { redirect } from "next/navigation";
import { createIssue, listProject } from "@/lib/actions";
import { getSessionProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Issue, Project } from "@/lib/types";

export default async function DashboardPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/auth/sign-in");

  const supabase = createSupabaseServerClient();
  const { data: projects } = await supabase!
    .from("projects")
    .select("*")
    .eq("owner_id", profile.id)
    .order("created_at", { ascending: false })
    .returns<Project[]>();

  const projectIds = (projects ?? []).map((project) => project.id);
  const { data: issues } = projectIds.length
    ? await supabase!.from("issues").select("*").in("project_id", projectIds).order("status").returns<Issue[]>()
    : { data: [] as Issue[] };

  return (
    <section className="mx-auto max-w-7xl px-5 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Owner Dashboard</h1>
        <p className="mt-2 text-slate-400">List repositories, sync GitHub metadata, and publish open issues.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <div className="space-y-6">
          <form action={listProject} className="rounded-md border border-white/10 bg-panel/80 p-5">
            <h2 className="mb-4 font-bold text-white">List Project</h2>
            <Field name="github_url" label="GitHub URL" placeholder="https://github.com/org/repo" required />
            <Field name="name" label="Fallback name" placeholder="Repo name" />
            <label className="mb-4 block text-sm font-medium text-slate-300">
              Description
              <textarea name="description" rows={3} className="mt-2 w-full rounded-md border border-white/10 bg-ink p-3 text-white outline-none focus:border-mint" />
            </label>
            <Field name="tech_tags" label="Extra tags" placeholder="TypeScript, Supabase, Tailwind" />
            <button className="w-full rounded-md bg-mint px-4 py-2.5 text-sm font-bold text-ink hover:bg-mint/90">Add project</button>
          </form>

          <form action={createIssue} className="rounded-md border border-white/10 bg-panel/80 p-5">
            <h2 className="mb-4 font-bold text-white">Create Issue</h2>
            <label className="mb-4 block text-sm font-medium text-slate-300">
              Project
              <select name="project_id" required className="mt-2 h-11 w-full rounded-md border border-white/10 bg-ink px-3 text-white outline-none focus:border-mint">
                {(projects ?? []).map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select>
            </label>
            <Field name="title" label="Title" placeholder="Implement OAuth callback tests" required />
            <label className="mb-4 block text-sm font-medium text-slate-300">
              Description
              <textarea name="description" rows={3} className="mt-2 w-full rounded-md border border-white/10 bg-ink p-3 text-white outline-none focus:border-mint" />
            </label>
            <label className="mb-4 block text-sm font-medium text-slate-300">
              Difficulty
              <select name="difficulty_level" className="mt-2 h-11 w-full rounded-md border border-white/10 bg-ink px-3 text-white outline-none focus:border-mint">
                <option value="beginner">beginner</option>
                <option value="intermediate">intermediate</option>
                <option value="advanced">advanced</option>
              </select>
            </label>
            <Field name="bounty_amount" label="Bounty amount" placeholder="250" />
            <label className="mb-4 flex items-center gap-2 text-sm text-slate-300">
              <input name="is_good_first_issue" type="checkbox" className="h-4 w-4 accent-mint" />
              good first issue
            </label>
            <button className="w-full rounded-md bg-mint px-4 py-2.5 text-sm font-bold text-ink hover:bg-mint/90">Publish issue</button>
          </form>
        </div>

        <div className="space-y-4">
          {(projects ?? []).map((project) => (
            <article key={project.id} className="rounded-md border border-white/10 bg-panel/80 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white">{project.name}</h2>
                  <p className="mt-2 text-sm text-slate-400">{project.description}</p>
                </div>
                <span className="rounded-md bg-white/10 px-2 py-1 text-xs font-semibold text-slate-300">{project.status}</span>
              </div>
              <div className="mt-5 grid gap-2">
                {(issues ?? []).filter((issue) => issue.project_id === project.id).map((issue) => (
                  <div key={issue.id} className="rounded-md bg-ink/80 px-3 py-2 text-sm text-slate-300">
                    {issue.title} · {issue.difficulty_level} · {issue.status}
                  </div>
                ))}
              </div>
            </article>
          ))}
          {!(projects ?? []).length ? (
            <div className="rounded-md border border-dashed border-white/15 p-10 text-center text-slate-400">Your listed projects will appear here.</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Field({ label, name, placeholder, required }: { label: string; name: string; placeholder?: string; required?: boolean }) {
  return (
    <label className="mb-4 block text-sm font-medium text-slate-300">
      {label}
      <input
        name={name}
        placeholder={placeholder}
        required={required}
        className="mt-2 h-11 w-full rounded-md border border-white/10 bg-ink px-3 text-white outline-none focus:border-mint"
      />
    </label>
  );
}
