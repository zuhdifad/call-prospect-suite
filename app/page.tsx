import Link from "next/link";

export default function Home() {
  return (
    <div className="text-center py-20">
      <h1 className="text-4xl font-bold mb-4">Call Prospect Suite</h1>
      <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
        A Chrome extension + dashboard that records your sales calls, translates notes into English,
        categorizes leads, estimates closing probability, and creates follow-up reminders.
      </p>
      <div className="flex justify-center gap-4">
        <Link
          href="/dashboard"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Open Dashboard
        </Link>
        <Link
          href="/calendar"
          className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-100"
        >
          Open Calendar
        </Link>
      </div>
    </div>
  );
}
