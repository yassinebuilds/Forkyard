import Image from "next/image";
import { ContributorBadge } from "@/components/ContributorBadge";
import { SkillTag } from "@/components/SkillTag";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Contribution, Project, UserProfile } from "@/lib/types";

export default async function ProfilePage({ params }: { params: { username: string } }) {
  const supabase = createSupabaseServerClient();
  if (!supabase) return <ProfileEmpty message="Connect Supabase to view contributor profiles." />;

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("github_username", params.username)
    .maybeSingle();

  if (!profile) return <ProfileEmpty message="Contributor not found." />;
  const typedProfile = profile as UserProfile;

  const { data: contributions } = await supabase
    .from("contributions")
    .select("*, projects(*)")
    .eq("user_id", typedProfile.id)
    .order("created_at", { ascending: false })
    .returns<(Contribution & { projects: Project | null })[]>();

  return (
    <section className="mx-auto max-w-5xl px-5 py-10">
      <div className="rounded-md border border-white/10 bg-panel/80 p-6">
        <div className="flex flex-wrap items-center gap-5">
          {typedProfile.avatar_url ? (
            <Image src={typedProfile.avatar_url} alt="" width={88} height={88} className="rounded-md" />
          ) : (
            <div className="h-[88px] w-[88px] rounded-md bg-white/10" />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-black text-white">{typedProfile.github_username}</h1>
              <ContributorBadge reputation={typedProfile.reputation_score} />
            </div>
            {typedProfile.bio ? <p className="mt-2 max-w-2xl text-slate-400">{typedProfile.bio}</p> : null}
            <p className="mt-2 text-sm font-semibold text-mint">{typedProfile.reputation_score} reputation</p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="mb-3 font-bold text-white">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {typedProfile.skills.length ? typedProfile.skills.map((skill) => <SkillTag key={skill} label={skill} />) : (
              <span className="text-sm text-slate-400">No skills added yet.</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-xl font-bold text-white">Contribution History</h2>
        <div className="grid gap-3">
          {(contributions ?? []).length ? (contributions ?? []).map((contribution) => (
            <article key={contribution.id} className="rounded-md border border-white/10 bg-white/[0.04] p-4">
              <h3 className="font-semibold text-white">{contribution.projects?.name ?? "Project"}</h3>
              <p className="mt-1 text-sm text-slate-400">{contribution.status} on {new Date(contribution.created_at).toLocaleDateString()}</p>
            </article>
          )) : (
            <div className="rounded-md border border-dashed border-white/15 p-8 text-center text-slate-400">No contributions yet.</div>
          )}
        </div>
      </div>
    </section>
  );
}

function ProfileEmpty({ message }: { message: string }) {
  return <section className="mx-auto max-w-4xl px-5 py-20 text-center text-slate-400">{message}</section>;
}
