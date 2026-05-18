import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { UploadAdminFileForm } from "./UploadAdminFileForm";

export default async function AdminUploadPage() {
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

  if (!profile?.is_admin) redirect("/dashboard");

  return <UploadAdminFileForm />;
}
