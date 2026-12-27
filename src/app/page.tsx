import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DashboardClient } from "@/components/DashboardClient";
import { createClient } from "@/lib/supabase/server";
import { mapApplicationRow, type ApplicationRow } from "@/lib/mappers";

async function ApplicationsLoader() {
  // Tells Next.js 16 this runs fresh on every request (safe for auth + Date.now()).
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("applied_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load applications: ${error.message}`);
  }

  const applications = ((data ?? []) as ApplicationRow[]).map(mapApplicationRow);

  return (
    <DashboardClient
      initialApplications={applications}
      userEmail={user.email ?? "Signed in"}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading your applications...
        </div>
      }
    >
      <ApplicationsLoader />
    </Suspense>
  );
}