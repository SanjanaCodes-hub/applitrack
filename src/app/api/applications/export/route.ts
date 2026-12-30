import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseApplicationQuery } from "@/lib/query";
import type { ApplicationRow } from "@/lib/mappers";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  // Neutralize Excel/Sheets formula injection if a cell begins with = + - @
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const parsed = parseApplicationQuery({
    q: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    sort: url.searchParams.get("sort") ?? undefined,
  });

  let query = supabase
    .from("applications")
    .select("*")
    .eq("user_id", user.id);

  if (parsed.status !== "all") {
    query = query.eq("status", parsed.status);
  }

  if (parsed.q) {
    const pattern = `%${parsed.q}%`;
    query = query.or(
      `company.ilike.${pattern},role.ilike.${pattern},location.ilike.${pattern},notes.ilike.${pattern}`
    );
  }

  switch (parsed.sort) {
    case "applied_asc":
      query = query.order("applied_at", { ascending: true });
      break;
    case "stipend_desc":
      query = query.order("stipend", { ascending: false, nullsFirst: false });
      break;
    case "company_asc":
      query = query.order("company", { ascending: true });
      break;
    default:
      query = query.order("applied_at", { ascending: false });
      break;
  }

  const { data, error } = await query;

  if (error) {
    console.error("GET /api/applications/export error:", error);
    return NextResponse.json(
      { error: "Failed to export applications." },
      { status: 500 }
    );
  }

  const header = [
    "Company",
    "Role",
    "Location",
    "Stipend (INR/mo)",
    "Status",
    "Applied Date",
    "Follow-up Date",
    "Job URL",
    "Notes",
  ].join(",");

  const rows = ((data ?? []) as ApplicationRow[]).map((row) =>
    [
      row.company,
      row.role,
      row.location,
      row.stipend,
      row.status,
      row.applied_at,
      row.follow_up_at,
      row.job_url,
      row.notes,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  const csv = [header, ...rows].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="applitrack-applications.csv"',
      "Cache-Control": "no-store",
    },
  });
}