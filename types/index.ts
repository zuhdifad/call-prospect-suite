export type LeadCategory = "Cold" | "Warm" | "Hot";

export type Call = {
  id: string;
  created_at: string;
  started_at: string | null;
  ended_at: string | null;
  duration_seconds: number;
  audio_url: string | null;
  customer_name: string | null;
  customer_profile: string | null;
  notes_raw: string | null;
  notes_translated: string | null;
  language: string | null;
  category: LeadCategory | null;
  call_good: boolean;
  reminder_created: boolean;
  reminder_at: string | null;
  probability_of_closing: number | null;
  timeline_plan: string | null;
  last_contact_at: string | null;
};

export type ReminderType =
  | "follow_up"
  | "policy_renewal"
  | "birthday"
  | "road_tax"
  | "no_reply";

export type Reminder = {
  id: string;
  created_at: string;
  call_id: string | null;
  type: ReminderType;
  title: string;
  due_at: string;
  completed: boolean;
};

export type DigestSummary = {
  follow_up: number;
  policy_renewal: number;
  birthday: number;
  road_tax: number;
  no_reply: number;
};
