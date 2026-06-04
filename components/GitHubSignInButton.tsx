"use client";

import { Github } from "lucide-react";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

export function GitHubSignInButton() {
  const configured = hasSupabaseEnv();

  async function signIn() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    });
  }

  return (
    <button
      type="button"
      onClick={signIn}
      disabled={!configured}
      className="inline-flex items-center justify-center gap-2 rounded-md bg-mint px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-mint/90 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
    >
      <Github className="h-4 w-4" aria-hidden />
      Sign in with GitHub
    </button>
  );
}
