"use client";

import { useEffect, useState } from "react";
import CallTable from "@/components/CallTable";
import { Call } from "@/types";

export default function DashboardPage() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/calls")
      .then((res) => res.json())
      .then((data) => {
        if (data.calls) setCalls(data.calls);
        if (data.error) setError(data.error);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Call Dashboard</h1>
        <p className="text-gray-600">
          Recorded calls are automatically transcribed, translated, categorized, and scored.
        </p>
      </div>

      {loading && <p className="text-gray-500">Loading calls…</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!loading && !error && <CallTable calls={calls} />}
    </div>
  );
}
