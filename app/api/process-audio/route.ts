import { NextRequest, NextResponse } from "next/server";
import { transcribeAudio, analyzeCall } from "@/lib/openai";
import { supabaseAdmin } from "@/lib/supabase";
import { addDays } from "date-fns";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const audioFile = form.get("audio") as File | null;
    const startedAt = (form.get("startedAt") as string) ?? new Date().toISOString();
    const duration = parseInt((form.get("duration") as string) ?? "0", 10);
    const customerName = (form.get("customerName") as string) || null;

    if (!audioFile || audioFile.size === 0) {
      return NextResponse.json({ error: "No audio file received" }, { status: 400 });
    }

    // 1. Transcribe
    const transcript = await transcribeAudio(audioFile);

    // 2. Analyze with LLM
    const analysis = await analyzeCall(transcript);

    // 3. Upload recording to Supabase Storage
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.webm`;
    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from("call-recordings")
      .upload(fileName, audioFile, { contentType: audioFile.type });

    if (uploadError) {
      console.error("Storage upload failed:", uploadError);
      return NextResponse.json(
        { error: "Failed to store recording" },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = supabaseAdmin.storage.from("call-recordings").getPublicUrl(uploadData.path);

    // 4. Insert call record
    const endedAt = new Date(
      new Date(startedAt).getTime() + duration * 1000
    ).toISOString();

    const { data: call, error: insertError } = await supabaseAdmin
      .from("calls")
      .insert({
        started_at: startedAt,
        ended_at: endedAt,
        duration_seconds: duration,
        audio_url: publicUrl,
        customer_name: customerName,
        notes_raw: transcript,
        notes_translated: analysis.notes_translated,
        language: analysis.language,
        category: analysis.category,
        call_good: analysis.call_good,
        probability_of_closing: analysis.probability_of_closing,
        timeline_plan: analysis.timeline_plan,
        last_contact_at: startedAt,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Call insert failed:", insertError);
      return NextResponse.json(
        { error: "Failed to save call record" },
        { status: 500 }
      );
    }

    // 5. Create reminder if call is good
    if (analysis.call_good && analysis.reminder_title) {
      const reminderAt = addDays(new Date(), 2).toISOString();
      const { error: reminderError } = await supabaseAdmin
        .from("reminders")
        .insert({
          call_id: call.id,
          type: "follow_up",
          title: analysis.reminder_title,
          due_at: reminderAt,
          completed: false,
        });

      if (reminderError) {
        console.error("Reminder insert failed:", reminderError);
      } else {
        await supabaseAdmin
          .from("calls")
          .update({ reminder_created: true, reminder_at: reminderAt })
          .eq("id", call.id);
      }
    }

    return NextResponse.json({ call, analysis });
  } catch (err) {
    console.error("Process audio error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
