import { Octokit } from "@octokit/rest";

export type GitHubRepoSnapshot = {
  name: string;
  description: string | null;
  stars: number;
  language: string | null;
  htmlUrl: string;
};

export function parseGitHubRepoUrl(url: string) {
  try {
    const parsed = new URL(url);
    const [owner, repo] = parsed.pathname.replace(/^\/|\/$/g, "").split("/");
    if (!owner || !repo || !parsed.hostname.includes("github.com")) {
      return null;
    }
    return { owner, repo: repo.replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

export async function fetchGitHubRepoSnapshot(githubUrl: string): Promise<GitHubRepoSnapshot | null> {
  const repoParts = parseGitHubRepoUrl(githubUrl);
  if (!repoParts) return null;

  const octokit = new Octokit({
    auth: process.env.GITHUB_TOKEN || undefined
  });

  const { data } = await octokit.repos.get(repoParts);

  return {
    name: data.name,
    description: data.description,
    stars: data.stargazers_count ?? 0,
    language: data.language,
    htmlUrl: data.html_url
  };
}
