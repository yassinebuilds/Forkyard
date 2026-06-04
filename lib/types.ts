export type DifficultyLevel = "beginner" | "intermediate" | "advanced";
export type ProjectStatus = "open" | "active" | "completed" | "archived";
export type IssueStatus = "open" | "in_progress" | "closed";
export type ContributionStatus = "joined" | "submitted" | "merged" | "rejected";

export type UserProfile = {
  id: string;
  github_username: string;
  avatar_url: string | null;
  bio: string | null;
  skills: string[];
  reputation_score: number;
  created_at: string;
};

export type Project = {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  github_url: string;
  repo_stars: number;
  tech_tags: string[];
  status: ProjectStatus;
  created_at: string;
};

export type Issue = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  difficulty_level: DifficultyLevel;
  is_good_first_issue: boolean;
  status: IssueStatus;
  bounty_amount: number | null;
};

export type Contribution = {
  id: string;
  user_id: string;
  project_id: string;
  issue_id: string | null;
  pr_url: string | null;
  status: ContributionStatus;
  created_at: string;
};

export type ProjectWithMeta = Project & {
  open_issue_count: number;
  match_score?: number;
};
