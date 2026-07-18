"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

interface CalendarDay {
  date: string;
  jobs: {
    bookingId: string;
    category: string;
    location: string;
    pickupAddress: string;
    status: string;
  }[];
}

function VendorCalendarPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";
  const [days, setDays] = useState<CalendarDay[]>([]);

  useEffect(() => {
    if (!vendorId) return;
    fetch(`/api/vendor/calendar?vendorId=${vendorId}`)
      .then((r) => r.json())
      .then(setDays);
  }, [vendorId]);

  if (!vendorId) return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Upcoming Job Calendar</h1>

      {days.length === 0 ? (
        <p className="text-gray-500 text-sm">No scheduled jobs coming up.</p>
      ) : (
        <div className="space-y-6">
          {days.map((day) => (
            <div key={day.date}>
              <h2 className="font-semibold text-sm text-gray-500 mb-2">
                {new Date(day.date).toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </h2>
              <div className="space-y-2">
                {day.jobs.map((job) => (
                  <div key={job.bookingId} className="border rounded-lg p-3 bg-white">
                    <p className="font-medium text-sm">
                      {job.category} · {job.location}
                    </p>
                    <p className="text-xs text-gray-500">{job.pickupAddress}</p>
                    <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full mt-1 inline-block">
                      {job.status}
                    </span>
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


export default function VendorCalendarPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorCalendarPage />
    </Suspense>
  );
}
