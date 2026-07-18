"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Script from "next/script";
import LiveTrackingMap from "@/components/LiveTrackingMap";

function TrackingPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") || "";
  const [data, setData] = useState<any>(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    fetch(`/api/bookings/${bookingId}/tracking`)
      .then((r) => r.json())
      .then(setData);
  }, [bookingId]);

  if (!bookingId) return <div className="p-6 text-red-600">Missing bookingId in URL.</div>;
  if (!data) return <div className="p-6">Loading...</div>;

  return (
    <>
      <Script
        src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY}`}
        strategy="afterInteractive"
        onLoad={() => setMapsLoaded(true)}
      />

      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-2">Track Your Vendor</h1>
        <p className="text-sm text-gray-500 mb-4">
          {data.vendor.name} · {data.vendor.phone} · Status: <strong>{data.status}</strong>
        </p>

        {mapsLoaded && (
          <LiveTrackingMap
            bookingId={data.bookingId}
            initialLocation={data.currentLocation}
            pickup={data.pickup}
          />
        )}
      </div>
    </>
  );
}


export default function TrackingPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <TrackingPage />
    </Suspense>
  );
}
