import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapApplicationRow, type ApplicationRow } from "@/lib/mappers";
import { applicationSchema, toDbPayload } from "@/lib/validations/application";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("user_id", user.id)
    .order("applied_at", { ascending: false });

  if (error) {
    console.error("GET /api/applications error:", error);
    return NextResponse.json(
      { error: "Failed to load applications." },
      { status: 500 }
    );
  }

  const applications = ((data ?? []) as ApplicationRow[]).map(mapApplicationRow);
  return NextResponse.json({ data: applications }, { status: 200 });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = applicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid application data." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("applications")
    .insert({
      ...toDbPayload(parsed.data),
      user_id: user.id,
    })
    .select("*")
    .single();

  if (error) {
    console.error("POST /api/applications error:", error);
    const isBadInput = ["22007", "22008", "22P02", "23514"].includes(error.code ?? "");
    return NextResponse.json(
      {
        error: isBadInput
          ? "One or more fields contain invalid values."
          : "Failed to create application.",
      },
      { status: isBadInput ? 400 : 500 }
    );
  }

  return NextResponse.json(
    { data: mapApplicationRow(data as ApplicationRow) },
    { status: 201 }
  );
}