import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapApplicationRow, type ApplicationRow } from "@/lib/mappers";
import {
  applicationIdSchema,
  applicationSchema,
  toDbPayload,
} from "@/lib/validations/application";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = applicationIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("GET /api/applications/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load application." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  return NextResponse.json(
    { data: mapApplicationRow(data as ApplicationRow) },
    { status: 200 }
  );
}

export async function PATCH(request: Request, context: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = applicationIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedBody = applicationSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error:
          parsedBody.error.issues[0]?.message ?? "Invalid application data.",
      },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("applications")
    .update(toDbPayload(parsedBody.data))
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("PATCH /api/applications/[id] error:", error);
    const isBadInput = ["22007", "22008", "22P02", "23514"].includes(error.code ?? "");
    return NextResponse.json(
      {
        error: isBadInput
          ? "One or more fields contain invalid values."
          : "Failed to update application.",
      },
      { status: isBadInput ? 400 : 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  return NextResponse.json(
    { data: mapApplicationRow(data as ApplicationRow) },
    { status: 200 }
  );
}

export async function DELETE(_request: Request, context: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = applicationIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("applications")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("DELETE /api/applications/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete application." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  return NextResponse.json({ deletedId: data.id }, { status: 200 });
}