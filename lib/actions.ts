"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fetchGitHubRepoSnapshot } from "@/lib/github";

function requireSupabase() {
  const supabase = createSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase is not configured. Add environment variables from .env.example.");
  }
  return supabase;
}

export async function listProject(formData: FormData) {
  const supabase = requireSupabase();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in");

  const githubUrl = String(formData.get("github_url") ?? "").trim();
  const fallbackName = String(formData.get("name") ?? "").trim();
  const tags = String(formData.get("tech_tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const snapshot = await fetchGitHubRepoSnapshot(githubUrl).catch(() => null);
  const techTags = Array.from(new Set([...(snapshot?.language ? [snapshot.language] : []), ...tags]));

  await supabase.from("projects").insert({
    owner_id: user.id,
    name: snapshot?.name || fallbackName,
    description: snapshot?.description || String(formData.get("description") ?? "").trim(),
    github_url: snapshot?.htmlUrl || githubUrl,
    repo_stars: snapshot?.stars ?? 0,
    tech_tags: techTags,
    status: "open"
  });

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/dashboard");
}

export async function joinProject(projectId: string) {
  const supabase = requireSupabase();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in");

  await supabase.from("contributions").insert({
    user_id: user.id,
    project_id: projectId,
    status: "joined"
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function createIssue(formData: FormData) {
  const supabase = requireSupabase();
  const projectId = String(formData.get("project_id") ?? "");

  await supabase.from("issues").insert({
    project_id: projectId,
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    difficulty_level: String(formData.get("difficulty_level") ?? "beginner"),
    is_good_first_issue: formData.get("is_good_first_issue") === "on",
    bounty_amount: Number(formData.get("bounty_amount") || 0) || null,
    status: "open"
  });

  revalidatePath("/dashboard");
  revalidatePath(`/projects/${projectId}`);
}
