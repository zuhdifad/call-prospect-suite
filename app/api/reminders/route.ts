import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("reminders")
    .select("*")
    .order("due_at", { ascending: true });

  if (error) {
    console.error("Fetch reminders error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reminders: data });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data, error } = await supabaseAdmin
      .from("reminders")
      .insert(body)
      .select()
      .single();

    if (error) {
      console.error("Create reminder error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ reminder: data }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { id, completed } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "Missing reminder id" }, { status: 400 });
    }

    const { error } = await supabaseAdmin
      .from("reminders")
      .update({ completed })
      .eq("id", id);

    if (error) {
      console.error("Toggle reminder error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
