import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getSessionProfile } from "@/lib/auth";
import { SignOutButton } from "@/components/SignOutButton";

export const metadata: Metadata = {
  title: "Forkyard",
  description: "An open source project marketplace for contributors and maintainers."
};

export default async function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await getSessionProfile();

  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/85 backdrop-blur">
          <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-mint text-sm font-black text-ink">FY</span>
              Forkyard
            </Link>
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Link className="rounded-md px-3 py-2 hover:bg-white/10" href="/explore">Explore</Link>
              <Link className="rounded-md px-3 py-2 hover:bg-white/10" href="/dashboard">Dashboard</Link>
              {profile ? (
                <>
                  <Link className="rounded-md px-3 py-2 hover:bg-white/10" href={`/profile/${profile.github_username}`}>
                    {profile.github_username}
                  </Link>
                  <SignOutButton />
                </>
              ) : (
                <Link className="rounded-md bg-mint px-3 py-2 font-semibold text-ink hover:bg-mint/90" href="/auth/sign-in">
                  Sign in
                </Link>
              )}
            </div>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
