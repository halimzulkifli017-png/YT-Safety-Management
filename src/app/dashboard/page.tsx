import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { Card } from "@/app/_components/Card";

export default async function DashboardPage() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Middleware already protects this route, but keep a safe fallback.
  if (!user) {
    return (
      <div className="rounded-lg border bg-white p-6">
        <p>You are not logged in.</p>
        <Link className="underline" href="/login">
          Go to login
        </Link>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, is_admin")
    .eq("id", user.id)
    .maybeSingle();

  const isAdmin = Boolean(profile?.is_admin);

  return (
    <div className="space-y-6 motion-safe:animate-[var(--animate-page-in)]">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Logged in as <span className="font-medium">{profile?.email}</span>
          {isAdmin ? " (Admin)" : ""}.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Submit a PDF safety report">
          <p>Upload your PDF report and fill in incident date/time.</p>
          <div className="mt-3">
            <Link
              className="ui-btn-primary"
              href="/dashboard/reports/new"
            >
              Submit report
            </Link>
          </div>
        </Card>

        <Card title="ERP (Emergency Response Plan)">
          <p>View the ERP document (Emergency Contact Person) and download it.</p>
          <div className="mt-3">
            <Link className="ui-btn-secondary" href="/dashboard/erp">
              Open ERP
            </Link>
          </div>
        </Card>

        <Card title="Download admin files">
          <p>Download PDFs uploaded by the admin (procedures, forms, etc.).</p>
          <div className="mt-3">
            <Link
              className="ui-btn-secondary"
              href="/dashboard/files"
            >
              View downloads
            </Link>
          </div>
        </Card>

        {isAdmin ? (
          <>
            <Card title="Admin: View all user reports">
              <p>See all submitted reports + details and download PDFs.</p>
              <div className="mt-3">
                <Link
                  className="ui-btn-secondary"
                  href="/dashboard/admin/reports"
                >
                  Open admin reports
                </Link>
              </div>
            </Card>

            <Card title="Admin: Upload PDFs for users">
              <p>Upload PDFs for users to download from the dashboard.</p>
              <div className="mt-3">
                <Link
                  className="ui-btn-secondary"
                  href="/dashboard/admin/files/upload"
                >
                  Upload admin file
                </Link>
              </div>
            </Card>
          </>
        ) : (
          <Card title="Need admin access?">
            <p className="mb-2">
              Ask the admin to run this SQL after you sign up:
            </p>
            <pre className="overflow-auto rounded-md border border-border/40 bg-surface2/60 p-3 text-xs text-foreground">
              update public.profiles set is_admin = true where email =
              {' "'}
              {profile?.email}
              {'"'}
              ;
            </pre>
          </Card>
        )}
      </div>
    </div>
  );
}
