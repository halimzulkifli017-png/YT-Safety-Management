import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .maybeSingle();
    isAdmin = Boolean(profile?.is_admin);
  }

  async function signOut() {
    "use server";
    const supabase = await supabaseServer();
    await supabase.auth.signOut();
  }

  return (
    <header className="border-b border-border/40 bg-background/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-semibold">
          Yuk Tung Safety Management
        </Link>

        <nav className="flex items-center gap-3 text-sm text-muted">
          {!user ? (
            <>
              <Link
                className="underline-offset-4 hover:underline hover:text-foreground"
                href="/login"
              >
                Login
              </Link>
              <Link
                className="underline-offset-4 hover:underline hover:text-foreground"
                href="/signup"
              >
                Sign up
              </Link>
            </>
          ) : (
            <>
              <Link
                className="underline-offset-4 hover:underline hover:text-foreground"
                href="/dashboard"
              >
                Dashboard
              </Link>
              <Link
                className="underline-offset-4 hover:underline hover:text-foreground"
                href="/dashboard/reports"
              >
                My reports
              </Link>
              <Link
                className="underline-offset-4 hover:underline hover:text-foreground"
                href="/dashboard/reports/new"
              >
                Submit report
              </Link>
              <Link
                className="underline-offset-4 hover:underline hover:text-foreground"
                href="/dashboard/files"
              >
                Downloads
              </Link>
              <Link
                className="underline-offset-4 hover:underline hover:text-foreground"
                href="/dashboard/erp"
              >
                ERP
              </Link>

              {isAdmin ? (
                <>
                  <span className="text-zinc-300">|</span>
                  <Link
                    className="underline-offset-4 hover:underline hover:text-foreground"
                    href="/dashboard/admin/reports"
                  >
                    Admin: Reports
                  </Link>
                  <Link
                    className="underline-offset-4 hover:underline hover:text-foreground"
                    href="/dashboard/admin/files/upload"
                  >
                    Admin: Upload
                  </Link>
                </>
              ) : null}

              <span className="text-muted">{user.email}</span>
              <form action={signOut}>
                <button
                  className="rounded-md border border-border/40 bg-surface/40 px-3 py-1 text-foreground hover:border-accent/40 hover:bg-surface/60 motion-safe:transition"
                  type="submit"
                >
                  Sign out
                </button>
              </form>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
