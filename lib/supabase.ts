import { createClient } from "@supabase/supabase-js";
import { Call, Reminder } from "@/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

export async function fetchCalls(): Promise<Call[]> {
  const { data, error } = await supabase
    .from("calls")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Call[]) ?? [];
}

export async function updateCall(
  id: string,
  updates: Partial<Call>
): Promise<Call> {
  const { data, error } = await supabase
    .from("calls")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Call;
}

export async function fetchReminders(): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from("reminders")
    .select("*")
    .order("due_at", { ascending: true });
  if (error) throw error;
  return (data as Reminder[]) ?? [];
}

export async function createReminder(
  reminder: Omit<Reminder, "id" | "created_at">
): Promise<Reminder> {
  const { data, error } = await supabase
    .from("reminders")
    .insert(reminder)
    .select()
    .single();
  if (error) throw error;
  return data as Reminder;
}

export async function toggleReminder(id: string, completed: boolean) {
  const { error } = await supabase
    .from("reminders")
    .update({ completed })
    .eq("id", id);
  if (error) throw error;
}
