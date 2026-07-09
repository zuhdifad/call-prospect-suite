import Digest from "@/components/Digest";
import ReminderList from "@/components/ReminderList";

export default function CalendarPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Calendar & Reminders</h1>
        <p className="text-gray-600">
          Follow-ups, renewals, birthdays, and expiries are pulled from your call dashboard.
        </p>
      </div>
      <Digest />
      <ReminderList />
    </div>
  );
}
