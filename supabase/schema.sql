create extension if not exists "pgcrypto";

create type public.project_status as enum ('open', 'active', 'completed', 'archived');
create type public.issue_status as enum ('open', 'in_progress', 'closed');
create type public.difficulty_level as enum ('beginner', 'intermediate', 'advanced');
create type public.contribution_status as enum ('joined', 'submitted', 'merged', 'rejected');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  github_username text unique not null,
  avatar_url text,
  bio text,
  skills text[] not null default '{}',
  reputation_score integer not null default 0 check (reputation_score >= 0),
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  description text,
  github_url text not null,
  repo_stars integer not null default 0 check (repo_stars >= 0),
  tech_tags text[] not null default '{}',
  status public.project_status not null default 'open',
  created_at timestamptz not null default now()
);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  difficulty_level public.difficulty_level not null default 'beginner',
  is_good_first_issue boolean not null default false,
  status public.issue_status not null default 'open',
  bounty_amount numeric(12, 2) check (bounty_amount is null or bounty_amount >= 0)
);

create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  issue_id uuid references public.issues(id) on delete set null,
  pr_url text,
  status public.contribution_status not null default 'joined',
  created_at timestamptz not null default now()
);

create index projects_owner_id_idx on public.projects(owner_id);
create index projects_tech_tags_idx on public.projects using gin(tech_tags);
create index issues_project_status_idx on public.issues(project_id, status);
create index issues_good_first_idx on public.issues(is_good_first_issue) where status = 'open';
create index contributions_user_id_idx on public.contributions(user_id);
create index contributions_project_id_idx on public.contributions(project_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, github_username, avatar_url, bio)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'user_name', new.raw_user_meta_data->>'preferred_username', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    new.raw_user_meta_data->>'bio'
  )
  on conflict (id) do update
  set
    github_username = excluded.github_username,
    avatar_url = excluded.avatar_url,
    bio = excluded.bio;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.users enable row level security;
alter table public.projects enable row level security;
alter table public.issues enable row level security;
alter table public.contributions enable row level security;

create policy "Profiles are public" on public.users
for select using (true);

create policy "Users can update own profile" on public.users
for update using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Projects are public" on public.projects
for select using (true);

create policy "Users can insert own projects" on public.projects
for insert with check (auth.uid() = owner_id);

create policy "Owners can update projects" on public.projects
for update using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Owners can delete projects" on public.projects
for delete using (auth.uid() = owner_id);

create policy "Issues are public" on public.issues
for select using (true);

create policy "Project owners can insert issues" on public.issues
for insert with check (
  exists (
    select 1 from public.projects
    where projects.id = issues.project_id
    and projects.owner_id = auth.uid()
  )
);

create policy "Project owners can update issues" on public.issues
for update using (
  exists (
    select 1 from public.projects
    where projects.id = issues.project_id
    and projects.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.projects
    where projects.id = issues.project_id
    and projects.owner_id = auth.uid()
  )
);

create policy "Contributions are public" on public.contributions
for select using (true);

create policy "Users can create own contributions" on public.contributions
for insert with check (auth.uid() = user_id);

create policy "Users can update own contributions" on public.contributions
for update using (auth.uid() = user_id)
with check (auth.uid() = user_id);
