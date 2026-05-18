import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export default async function ErpPage() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const pdfUrl = "/erp/emergency-contact-person.pdf";

  return (
    <div className="space-y-4 motion-safe:animate-[var(--animate-page-in)]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">ERP</h1>
          <p className="mt-1 text-sm text-muted">
            Emergency Response Plan document (view or download).
          </p>
        </div>

        <div className="flex gap-2">
          <a className="ui-btn-secondary" href={pdfUrl} download>
            Download PDF
          </a>
          <Link className="ui-btn-secondary" href="/dashboard">
            Back to dashboard
          </Link>
        </div>
      </div>

      <div className="ui-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-border/40 bg-surface/50 px-4 py-3">
          <div className="text-sm font-medium">Emergency Contact Person</div>
          <a
            className="text-sm text-accent underline-offset-4 hover:underline"
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open in new tab
          </a>
        </div>
        <div className="aspect-[4/5] w-full bg-background">
          <iframe
            title="ERP PDF"
            src={`${pdfUrl}#view=FitH`}
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}

