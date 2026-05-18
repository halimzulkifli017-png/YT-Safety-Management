"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export function UploadAdminFileForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!file) {
      setError("Please choose a PDF file.");
      return;
    }
    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }

    setLoading(true);
    const supabase = supabaseBrowser();

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) {
      setLoading(false);
      setError("You are not logged in.");
      return;
    }

    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(Date.now());
    const filePath = `${id}.pdf`;

    const { error: uploadErr } = await supabase.storage
      .from("admin-files")
      .upload(filePath, file, { contentType: "application/pdf", upsert: false });

    if (uploadErr) {
      setLoading(false);
      setError(uploadErr.message);
      return;
    }

    const { error: insertErr } = await supabase.from("admin_files").insert({
      uploader_id: user.id,
      title,
      description: description || null,
      original_filename: file.name,
      file_path: filePath,
    });

    setLoading(false);
    if (insertErr) {
      setError(insertErr.message);
      return;
    }

    setSuccess("File uploaded successfully.");
    setTitle("");
    setDescription("");
    setFile(null);
    router.refresh();
  }

  return (
    <div className="ui-card mx-auto max-w-2xl p-6 motion-safe:animate-[var(--animate-page-in)]">
      <h1 className="text-xl font-semibold">Admin: Upload PDF for users</h1>
      <p className="mt-1 text-sm text-muted">
        Upload a PDF so users can download it from the dashboard.
      </p>

      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <div className="space-y-1">
          <label className="text-sm font-medium">Title</label>
          <input
            className="ui-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Description (optional)</label>
          <textarea
            className="ui-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">PDF file</label>
          <input
            className="ui-input"
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
          />
        </div>

        {error ? (
          <div className="ui-alert-danger">{error}</div>
        ) : null}

        {success ? (
          <div className="ui-alert-success">{success}</div>
        ) : null}

        <button
          className="ui-btn-primary"
          type="submit"
          disabled={loading}
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </form>
    </div>
  );
}
