import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

type ReportRow = {
  id: string;
  user_id: string;
  title: string | null;
  description: string | null;
  incident_date: string | null;
  incident_time: string | null;
  created_at: string;
  original_filename: string | null;
  file_path: string;
  profiles?: { email: string | null } | null;
};

export default async function AdminReportsPage() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_admin) {
    redirect("/dashboard");
  }

  const { data: reports, error } = await supabase
    .from("reports")
    .select(
      "id,user_id,title,description,incident_date,incident_time,created_at,original_filename,file_path,profiles(email)",
    )
    .order("created_at", { ascending: false })
    .returns<ReportRow[]>();

  async function downloadReport(formData: FormData) {
    "use server";
    const filePath = String(formData.get("file_path") || "");
    if (!filePath) return;

    const supabase = await supabaseServer();
    const { data, error } = await supabase.storage
      .from("user-reports")
      .createSignedUrl(filePath, 60);

    if (error || !data?.signedUrl) return;
    redirect(data.signedUrl);
  }

  return (
    <div className="space-y-4 motion-safe:animate-[var(--animate-page-in)]">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">User Reports</h1>
            <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-xs text-accent">
              Admin
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            View all submitted reports and download PDFs.
          </p>
        </div>
      </div>

      {error ? (
        <div className="ui-alert-danger">{error.message}</div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-border/40 bg-surface/40 backdrop-blur shadow-[var(--shadow-glow)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface/70 text-muted">
            <tr>
              <th className="px-4 py-2">User</th>
              <th className="px-4 py-2">Submitted</th>
              <th className="px-4 py-2">Incident</th>
              <th className="px-4 py-2">Title</th>
              <th className="px-4 py-2">File</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {(reports || []).map((r) => (
              <tr
                key={r.id}
                className="border-t border-border/40 align-top hover:bg-surface/60 motion-safe:transition-colors"
              >
                <td className="px-4 py-2">
                  <div className="font-medium">{r.profiles?.email || r.user_id}</div>
                </td>
                <td className="px-4 py-2 text-muted">
                  {new Date(r.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-2 text-muted">
                  <div>{r.incident_date || "-"}</div>
                  <div>{r.incident_time || "-"}</div>
                </td>
                <td className="px-4 py-2">
                  <div className="font-medium">{r.title || "-"}</div>
                  {r.description ? (
                    <div className="text-xs text-muted">{r.description}</div>
                  ) : null}
                </td>
                <td className="px-4 py-2 text-muted">
                  {r.original_filename || "report.pdf"}
                </td>
                <td className="px-4 py-2">
                  <form action={downloadReport}>
                    <input type="hidden" name="file_path" value={r.file_path} />
                    <button
                      className="ui-btn-secondary px-3 py-1"
                      type="submit"
                    >
                      Download
                    </button>
                  </form>
                </td>
              </tr>
            ))}

            {(reports || []).length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-muted" colSpan={6}>
                  No reports submitted yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
