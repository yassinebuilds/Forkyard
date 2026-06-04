import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Issue, Project, ProjectWithMeta, UserProfile } from "@/lib/types";

export function scoreProjectMatch(userSkills: string[], projectTags: string[]) {
  const skills = new Set(userSkills.map((skill) => skill.toLowerCase()));
  return projectTags.reduce((score, tag) => score + (skills.has(tag.toLowerCase()) ? 1 : 0), 0);
}

export async function getProjectsWithIssueCounts() {
  const supabase = createSupabaseServerClient();
  if (!supabase) return [] as ProjectWithMeta[];

  const [{ data: projects }, { data: issues }] = await Promise.all([
    supabase.from("projects").select("*").order("created_at", { ascending: false }).returns<Project[]>(),
    supabase.from("issues").select("project_id,status").eq("status", "open").returns<Pick<Issue, "project_id" | "status">[]>()
  ]);

  const counts = new Map<string, number>();
  for (const issue of issues ?? []) {
    counts.set(issue.project_id, (counts.get(issue.project_id) ?? 0) + 1);
  }

  return (projects ?? []).map((project) => ({
    ...project,
    open_issue_count: counts.get(project.id) ?? 0
  }));
}

export async function getExploreProjects(searchParams: {
  q?: string;
  tag?: string;
  difficulty?: string;
  goodFirst?: string;
}) {
  const supabase = createSupabaseServerClient();
  if (!supabase) return [] as ProjectWithMeta[];

  const {
    data: { user }
  } = await supabase.auth.getUser();

  let profile: UserProfile | null = null;
  if (user) {
    const { data } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle();
    profile = (data as UserProfile | null) ?? null;
  }

  const projects = await getProjectsWithIssueCounts();
  const projectIds = projects.map((project) => project.id);

  let issueProjectIds = new Set(projectIds);
  if (searchParams.difficulty || searchParams.goodFirst === "true") {
    let query = supabase.from("issues").select("project_id").eq("status", "open");
    if (searchParams.difficulty) {
      query = query.eq("difficulty_level", searchParams.difficulty);
    }
    if (searchParams.goodFirst === "true") {
      query = query.eq("is_good_first_issue", true);
    }
    const { data } = await query.returns<Pick<Issue, "project_id">[]>();
    issueProjectIds = new Set((data ?? []).map((issue) => issue.project_id));
  }

  const q = searchParams.q?.toLowerCase().trim();
  const tag = searchParams.tag?.toLowerCase().trim();

  return projects
    .filter((project) => {
      const matchesText = !q || `${project.name} ${project.description ?? ""}`.toLowerCase().includes(q);
      const matchesTag = !tag || project.tech_tags.some((techTag) => techTag.toLowerCase() === tag);
      return matchesText && matchesTag && issueProjectIds.has(project.id);
    })
    .map((project) => ({
      ...project,
      match_score: profile ? scoreProjectMatch(profile.skills, project.tech_tags) : 0
    }))
    .sort((a, b) => (b.match_score ?? 0) - (a.match_score ?? 0) || b.repo_stars - a.repo_stars);
}
