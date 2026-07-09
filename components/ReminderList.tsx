"use client";

import { useEffect, useState } from "react";
import { Reminder, ReminderType } from "@/types";
import { format, parseISO, startOfDay, isSameDay } from "date-fns";

const typeLabels: Record<ReminderType, string> = {
  follow_up: "Follow-up call",
  policy_renewal: "Policy renewal",
  birthday: "Birthday",
  road_tax: "Road tax expires",
  no_reply: "Lead hasn't replied",
};

export default function ReminderList() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: "",
    type: "follow_up" as ReminderType,
    due_at: "",
  });

  const load = () => {
    fetch("/api/reminders")
      .then((res) => res.json())
      .then((data) => setReminders(data.reminders ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (id: string, completed: boolean) => {
    await fetch("/api/reminders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed }),
    });
    load();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        type: form.type,
        due_at: new Date(form.due_at).toISOString(),
        completed: false,
      }),
    });
    setForm({ title: "", type: "follow_up", due_at: "" });
    load();
  };

  // Group by day
  const groups = reminders.reduce<Record<string, Reminder[]>>((acc, r) => {
    const day = startOfDay(parseISO(r.due_at)).toISOString();
    acc[day] = acc[day] ?? [];
    acc[day].push(r);
    return acc;
  }, {});

  const sortedDays = Object.keys(groups).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime()
  );

  return (
    <div>
      <form
        onSubmit={submit}
        className="bg-white border border-gray-200 rounded-lg p-4 mb-6 flex flex-wrap gap-3 items-end"
      >
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-gray-700 mb-1">Title</label>
          <input
            required
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
          <select
            className="border border-gray-300 rounded px-3 py-2"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as ReminderType })}
          >
            {Object.entries(typeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Due</label>
          <input
            required
            type="datetime-local"
            className="border border-gray-300 rounded px-3 py-2"
            value={form.due_at}
            onChange={(e) => setForm({ ...form, due_at: e.target.value })}
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Add Reminder
        </button>
      </form>

      {loading ? (
        <p className="text-gray-500">Loading reminders…</p>
      ) : sortedDays.length === 0 ? (
        <p className="text-gray-500">No reminders yet.</p>
      ) : (
        <div className="space-y-6">
          {sortedDays.map((day) => (
            <div key={day}>
              <h3 className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">
                {isSameDay(parseISO(day), new Date())
                  ? "Today"
                  : format(parseISO(day), "EEEE, dd MMM yyyy")}
              </h3>
              <div className="space-y-2">
                {groups[day].map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={r.completed}
                        onChange={(e) => toggle(r.id, e.target.checked)}
                        className="h-4 w-4"
                      />
                      <div>
                        <p className={`font-medium ${r.completed ? "line-through text-gray-400" : ""}`}>
                          {r.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {typeLabels[r.type]} · {format(parseISO(r.due_at), "HH:mm")}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
