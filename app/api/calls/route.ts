import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("calls")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Fetch calls error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ calls: data });
}

export async function PATCH(request: NextRequest) {
  try {
    const { id, ...updates } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Missing call id" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("calls")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Update call error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ call: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
