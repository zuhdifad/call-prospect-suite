"use client";

import { useEffect, useState } from "react";
import { DigestSummary } from "@/types";

const labels: Record<keyof DigestSummary, string> = {
  follow_up: "follow-up calls",
  policy_renewal: "policy renewal",
  birthday: "birthday",
  road_tax: "client road tax expiring",
  no_reply: "leads haven't replied for 7 days",
};

export default function Digest() {
  const [digest, setDigest] = useState<DigestSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/digest")
      .then((res) => res.json())
      .then((data) => setDigest(data.digest))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Loading morning digest…</p>;
  if (!digest) return null;

  const entries = Object.entries(digest).filter(([, count]) => count > 0);

  return (
    <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6">
      <h2 className="font-semibold text-blue-900 mb-2">Good morning — today you have:</h2>
      {entries.length === 0 ? (
        <p className="text-blue-800">Nothing scheduled for today.</p>
      ) : (
        <ul className="space-y-1">
          {entries.map(([key, count]) => (
            <li key={key} className="text-blue-800">
              <span className="font-bold">{count}</span> {labels[key as keyof DigestSummary]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
