import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export default async function FilesPage() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: files, error } = await supabase
    .from("admin_files")
    .select("id,title,description,original_filename,file_path,created_at")
    .order("created_at", { ascending: false });

  async function downloadAdminFile(formData: FormData) {
    "use server";
    const filePath = String(formData.get("file_path") || "");
    if (!filePath) return;

    const supabase = await supabaseServer();
    const { data, error } = await supabase.storage
      .from("admin-files")
      .createSignedUrl(filePath, 60);

    if (error || !data?.signedUrl) return;
    redirect(data.signedUrl);
  }

  return (
    <div className="space-y-4 motion-safe:animate-[var(--animate-page-in)]">
      <div>
        <h1 className="text-xl font-semibold">Downloads</h1>
        <p className="mt-1 text-sm text-muted">PDFs uploaded by admin for everyone.</p>
      </div>

      {error ? (
        <div className="ui-alert-danger">{error.message}</div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-border/40 bg-surface/40 backdrop-blur shadow-[var(--shadow-glow)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface/70 text-muted">
            <tr>
              <th className="px-4 py-2">Title</th>
              <th className="px-4 py-2">Uploaded</th>
              <th className="px-4 py-2">File</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {(files || []).map((f) => (
              <tr
                key={f.id}
                className="border-t border-border/40 hover:bg-surface/60 motion-safe:transition-colors"
              >
                <td className="px-4 py-2">
                  <div className="font-medium">{f.title}</div>
                  {f.description ? (
                    <div className="text-xs text-muted">{f.description}</div>
                  ) : null}
                </td>
                <td className="px-4 py-2 text-muted">
                  {new Date(f.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-2 text-muted">
                  {f.original_filename || "file.pdf"}
                </td>
                <td className="px-4 py-2">
                  <form action={downloadAdminFile}>
                    <input type="hidden" name="file_path" value={f.file_path} />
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

            {(files || []).length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-muted" colSpan={4}>
                  No files uploaded yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
