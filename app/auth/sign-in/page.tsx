import { GitHubSignInButton } from "@/components/GitHubSignInButton";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export default function SignInPage() {
  return (
    <section className="mx-auto grid min-h-[70vh] max-w-xl place-items-center px-5 py-20">
      <div className="w-full rounded-md border border-white/10 bg-panel/80 p-8 text-center">
        <h1 className="text-3xl font-black text-white">Sign in to Forkyard</h1>
        <p className="mt-3 text-slate-400">Use GitHub OAuth to create a contributor profile from your public GitHub metadata.</p>
        <div className="mt-7">
          <GitHubSignInButton />
        </div>
        {!hasSupabaseEnv() ? (
          <p className="mt-4 text-sm text-amber-200">Supabase environment variables are missing.</p>
        ) : null}
      </div>
    </section>
  );
}
