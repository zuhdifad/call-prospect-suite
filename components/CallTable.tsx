"use client";

import { useState, useCallback } from "react";
import { Call, LeadCategory } from "@/types";
import { format } from "date-fns";

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function CallTable({ calls }: { calls: Call[] }) {
  const [items, setItems] = useState<Call[]>(calls);
  const [savingId, setSavingId] = useState<string | null>(null);

  const updateField = useCallback(
    async (id: string, field: keyof Call, value: string | number | null) => {
      setSavingId(id);
      try {
        const res = await fetch("/api/calls", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, [field]: value }),
        });
        const json = await res.json();
        if (json.call) {
          setItems((prev) =>
            prev.map((c) => (c.id === id ? json.call : c))
          );
        }
      } finally {
        setSavingId(null);
      }
    },
    []
  );

  const categoryColor: Record<LeadCategory, string> = {
    Cold: "bg-gray-100 text-gray-700",
    Warm: "bg-yellow-100 text-yellow-800",
    Hot: "bg-red-100 text-red-800",
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 text-left">
          <tr>
            <th className="px-4 py-3 font-medium">Date & Time</th>
            <th className="px-4 py-3 font-medium">Duration</th>
            <th className="px-4 py-3 font-medium">Customer Name</th>
            <th className="px-4 py-3 font-medium">Profile</th>
            <th className="px-4 py-3 font-medium w-96">Notes (English)</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium">Probability</th>
            <th className="px-4 py-3 font-medium">Reminder</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map((call) => (
            <tr key={call.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 whitespace-nowrap">
                {call.started_at
                  ? format(new Date(call.started_at), "dd MMM yyyy HH:mm")
                  : "-"}
                {savingId === call.id && (
                  <span className="ml-2 text-xs text-blue-600">saving…</span>
                )}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {formatDuration(call.duration_seconds)}
              </td>
              <td className="px-4 py-3">
                <input
                  className="w-full bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none py-1"
                  defaultValue={call.customer_name ?? ""}
                  onBlur={(e) =>
                    updateField(call.id, "customer_name", e.target.value || null)
                  }
                />
              </td>
              <td className="px-4 py-3">
                <input
                  className="w-full bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none py-1"
                  defaultValue={call.customer_profile ?? ""}
                  onBlur={(e) =>
                    updateField(call.id, "customer_profile", e.target.value || null)
                  }
                />
              </td>
              <td className="px-4 py-3">
                <textarea
                  className="w-full bg-transparent border border-gray-200 rounded p-2 focus:border-blue-500 outline-none resize-y"
                  rows={3}
                  defaultValue={call.notes_translated ?? ""}
                  onBlur={(e) =>
                    updateField(call.id, "notes_translated", e.target.value || null)
                  }
                />
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    categoryColor[(call.category as LeadCategory) ?? "Cold"]
                  }`}
                >
                  {call.category ?? "-"}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${call.probability_of_closing ?? 0}%` }}
                    />
                  </div>
                  <span className="text-xs">
                    {call.probability_of_closing ?? 0}%
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {call.timeline_plan ?? ""}
                </div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-xs">
                {call.reminder_created ? (
                  <span className="text-green-700">
                    {call.reminder_at
                      ? format(new Date(call.reminder_at), "dd MMM yyyy")
                      : "Set"}
                  </span>
                ) : (
                  <span className="text-gray-400">No reminder</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          No calls recorded yet. Use the Chrome extension to record your first call.
        </div>
      )}
    </div>
  );
}
