import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export default async function MyReportsPage() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: reports, error } = await supabase
    .from("reports")
    .select("id,title,incident_date,incident_time,created_at,original_filename,file_path")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  async function downloadMyReport(formData: FormData) {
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
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-semibold">My reports</h1>
          <p className="mt-1 text-sm text-muted">Your submitted PDF reports.</p>
        </div>
        <Link
          className="ui-btn-primary"
          href="/dashboard/reports/new"
        >
          Submit new
        </Link>
      </div>

      {error ? (
        <div className="ui-alert-danger">{error.message}</div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-border/40 bg-surface/40 backdrop-blur shadow-[var(--shadow-glow)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface/70 text-muted">
            <tr>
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
                className="border-t border-border/40 hover:bg-surface/60 motion-safe:transition-colors"
              >
                <td className="px-4 py-2 text-muted">
                  {new Date(r.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-2 text-muted">
                  <div>{r.incident_date || "-"}</div>
                  <div>{r.incident_time || "-"}</div>
                </td>
                <td className="px-4 py-2 font-medium">{r.title || "-"}</td>
                <td className="px-4 py-2 text-muted">
                  {r.original_filename || "report.pdf"}
                </td>
                <td className="px-4 py-2">
                  <form action={downloadMyReport}>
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
                <td className="px-4 py-6 text-muted" colSpan={5}>
                  No reports yet. Submit your first report.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
