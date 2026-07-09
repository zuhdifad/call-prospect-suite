import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  const file = new File([audioBlob], "recording.webm", {
    type: audioBlob.type || "audio/webm",
  });

  const result = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
    response_format: "text",
  });

  return result as unknown as string;
}

export type CallAnalysis = {
  notes_translated: string;
  language: string;
  category: "Cold" | "Warm" | "Hot";
  call_good: boolean;
  probability_of_closing: number;
  timeline_plan: string;
  reminder_title: string;
};

export async function analyzeCall(transcript: string): Promise<CallAnalysis> {
  const prompt = `You are a sales assistant for cloud infrastructure and AI solutions. Analyze the following call transcript and return a single JSON object with these exact keys:

- "notes_translated": the full call notes translated into clear English. If the transcript is already in English, clean and summarize it. Preserve important facts, dates, objections, and next steps.
- "language": the original language detected (e.g., "Bahasa Indonesia", "Bahasa Malaysia", "Chinese", "English").
- "category": classify the lead as exactly one of "Cold", "Warm", or "Hot" based on buying intent, budget discussion, and timeline clarity.
- "call_good": boolean. true if the conversation went well, the prospect is responsive, and a follow-up is worthwhile. false if the prospect was rude, clearly not interested, or the call quality was too poor.
- "probability_of_closing": integer 0-100. Estimate based on how concrete their implementation timeline is for cloud/AI solutions.
- "timeline_plan": short sentence describing when they plan to implement (e.g., "Q3 2026", "within 1 month", "still evaluating").
- "reminder_title": short reminder title if call_good is true, otherwise empty string.

Transcript:
"""
${transcript}
"""`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "You only output valid JSON. Do not include markdown formatting.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.2,
  });

  const text = response.choices[0]?.message?.content?.trim() ?? "{}";
  const cleaned = text.replace(/^```json\s*|\s*```$/g, "");
  return JSON.parse(cleaned) as CallAnalysis;
}
