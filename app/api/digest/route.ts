import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { startOfDay, endOfDay, subDays } from "date-fns";

export async function GET() {
  try {
    const todayStart = startOfDay(new Date()).toISOString();
    const todayEnd = endOfDay(new Date()).toISOString();
    const sevenDaysAgo = subDays(new Date(), 7).toISOString();

    const [dueTodayResult, noReplyResult] = await Promise.all([
      supabaseAdmin
        .from("reminders")
        .select("type")
        .gte("due_at", todayStart)
        .lte("due_at", todayEnd)
        .eq("completed", false),
      supabaseAdmin
        .from("calls")
        .select("id", { count: "exact", head: true })
        .lt("last_contact_at", sevenDaysAgo)
        .neq("category", "Cold"),
    ]);

    if (dueTodayResult.error) throw dueTodayResult.error;
    if (noReplyResult.error) throw noReplyResult.error;

    const summary = {
      follow_up: 0,
      policy_renewal: 0,
      birthday: 0,
      road_tax: 0,
      no_reply: noReplyResult.count ?? 0,
    };

    for (const row of dueTodayResult.data ?? []) {
      const type = row.type as keyof typeof summary;
      if (type in summary) summary[type]++;
    }

    return NextResponse.json({ digest: summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
