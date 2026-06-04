# Forkyard

Forkyard is an open source marketplace for contributors and project maintainers, built with Next.js 14 App Router, Supabase Auth/Postgres, Tailwind CSS, and Octokit.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add Supabase credentials plus an optional `GITHUB_TOKEN`.

3. Run the SQL in `supabase/schema.sql` in your Supabase SQL editor.

4. Enable GitHub OAuth in Supabase Auth and set the callback URL to:

   ```text
   http://localhost:3000/auth/callback
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

## What Is Scaffolded

- GitHub OAuth sign-in through Supabase.
- First-login profile creation from GitHub metadata via a Postgres trigger.
- Project, issue, contribution, and user tables with RLS policies.
- Landing, explore, project detail, profile, and dashboard pages.
- GitHub repository metadata refresh with Octokit.
- Skill-based project ranking for authenticated contributors.
