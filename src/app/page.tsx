import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DashboardClient } from "@/components/DashboardClient";
import { DashboardSkeleton } from "@/components/DashboardSkeleton";
import { createClient } from "@/lib/supabase/server";
import { mapApplicationRow, type ApplicationRow } from "@/lib/mappers";
import { PAGE_SIZE, parseApplicationQuery } from "@/lib/query";
import type { ApplicationStatus } from "@/types/application";

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function createEmptyCounts(): Record<ApplicationStatus, number> {
  return {
    saved: 0,
    applied: 0,
    oa: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  };
}

async function ApplicationsLoader({ searchParams }: HomePageProps) {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const rawParams = await searchParams;
  const query = parseApplicationQuery(rawParams);

  let tableQuery = supabase
    .from("applications")
    .select("*", { count: "exact" })
    .eq("user_id", user.id);

  if (query.status !== "all") {
    tableQuery = tableQuery.eq("status", query.status);
  }

  if (query.q) {
    const pattern = `%${query.q}%`;
    tableQuery = tableQuery.or(
      `company.ilike.${pattern},role.ilike.${pattern},location.ilike.${pattern},notes.ilike.${pattern}`
    );
  }

  switch (query.sort) {
    case "applied_asc":
      tableQuery = tableQuery.order("applied_at", { ascending: true });
      break;
    case "stipend_desc":
      tableQuery = tableQuery.order("stipend", {
        ascending: false,
        nullsFirst: false,
      });
      break;
    case "company_asc":
      tableQuery = tableQuery.order("company", { ascending: true });
      break;
    default:
      tableQuery = tableQuery.order("applied_at", { ascending: false });
      break;
  }

  const from = (query.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  tableQuery = tableQuery.range(from, to);

  const countsQuery = supabase
    .from("applications")
    .select("status")
    .eq("user_id", user.id);

  const [rowsResult, countsResult] = await Promise.all([
    tableQuery,
    countsQuery,
  ]);

  if (rowsResult.error) {
    throw new Error(`Failed to load applications: ${rowsResult.error.message}`);
  }
  if (countsResult.error) {
    throw new Error(`Failed to load pipeline counts: ${countsResult.error.message}`);
  }

  const statusCounts = createEmptyCounts();
  for (const row of countsResult.data ?? []) {
    const s = row.status as ApplicationStatus;
    if (s in statusCounts) {
      statusCounts[s] += 1;
    }
  }

  const applications = ((rowsResult.data ?? []) as ApplicationRow[]).map(
    mapApplicationRow
  );

  return (
    <DashboardClient
      applications={applications}
      statusCounts={statusCounts}
      totalFilteredCount={rowsResult.count ?? 0}
      query={query}
      userEmail={user.email ?? "Signed in"}
    />
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ApplicationsLoader searchParams={searchParams} />
    </Suspense>
  );
}