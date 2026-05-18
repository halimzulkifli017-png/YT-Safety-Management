"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function NewReportPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [incidentDate, setIncidentDate] = useState("");
  const [incidentTime, setIncidentTime] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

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

    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : String(Date.now());
    const filePath = `${user.id}/${id}.pdf`;

    const { error: uploadErr } = await supabase.storage
      .from("user-reports")
      .upload(filePath, file, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadErr) {
      setLoading(false);
      setError(uploadErr.message);
      return;
    }

    const { error: insertErr } = await supabase.from("reports").insert({
      user_id: user.id,
      original_filename: file.name,
      file_path: filePath,
      title: title || null,
      description: description || null,
      incident_date: incidentDate || null,
      incident_time: incidentTime || null,
    });

    setLoading(false);
    if (insertErr) {
      setError(insertErr.message);
      return;
    }

    setSuccess("Report submitted successfully.");
    setTitle("");
    setDescription("");
    setIncidentDate("");
    setIncidentTime("");
    setFile(null);
    router.refresh();
  }

  return (
    <div className="ui-card mx-auto max-w-2xl p-6 motion-safe:animate-[var(--animate-page-in)]">
      <h1 className="text-xl font-semibold">Submit PDF Safety Report</h1>
      <p className="mt-1 text-sm text-muted">
        Upload your PDF report. Admin will be able to view details + download it.
      </p>

      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <div className="space-y-1">
          <label className="text-sm font-medium">Title (optional)</label>
          <input
            className="ui-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-sm font-medium">Incident date</label>
            <input
              className="ui-input"
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Incident time</label>
            <input
              className="ui-input"
              type="time"
              value={incidentTime}
              onChange={(e) => setIncidentTime(e.target.value)}
            />
          </div>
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
          {loading ? "Submitting..." : "Submit report"}
        </button>
      </form>
    </div>
  );
}
