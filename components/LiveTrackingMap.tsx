"use client";

import { useEffect, useRef, useState } from "react";
import { useBookingTrackingSocket } from "@/hooks/useSocket";

interface LiveTrackingMapProps {
  bookingId: string;
  initialLocation: { lat: number; lng: number } | null;
  pickup: { lat?: number | null; lng?: number | null; address: string };
}

declare global {
  interface Window {
    google: any;
  }
}

/**
 * Renders a Google Map with a live-updating vendor marker.
 * Primary updates come via Socket.io (instant); a 10s polling fallback
 * covers the case where the custom Socket.io server isn't running.
 */
export default function LiveTrackingMap({ bookingId, initialLocation, pickup }: LiveTrackingMapProps) {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [currentLocation, setCurrentLocation] = useState(initialLocation);

  const { location: socketLocation } = useBookingTrackingSocket(bookingId);

  // Polling fallback in case Socket.io isn't reachable
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetch(`/api/bookings/${bookingId}/tracking`);
      const data = await res.json();
      if (data.currentLocation) setCurrentLocation(data.currentLocation);
    }, 10000);
    return () => clearInterval(interval);
  }, [bookingId]);

  useEffect(() => {
    if (socketLocation) setCurrentLocation(socketLocation);
  }, [socketLocation]);

  useEffect(() => {
    if (!window.google || !mapDivRef.current || !currentLocation) return;

    if (!mapRef.current) {
      mapRef.current = new window.google.maps.Map(mapDivRef.current, {
        center: currentLocation,
        zoom: 14,
        disableDefaultUI: true,
      });
      markerRef.current = new window.google.maps.Marker({
        position: currentLocation,
        map: mapRef.current,
        title: "Vendor",
      });

      if (pickup.lat && pickup.lng) {
        new window.google.maps.Marker({
          position: { lat: pickup.lat, lng: pickup.lng },
          map: mapRef.current,
          title: "Pickup",
          icon: { url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png" },
        });
      }
    } else {
      markerRef.current.setPosition(currentLocation);
      mapRef.current.panTo(currentLocation);
    }
  }, [currentLocation, pickup]);

  return (
    <div>
      <div ref={mapDivRef} className="w-full h-80 rounded-lg bg-gray-100" />
      {!currentLocation && (
        <p className="text-sm text-gray-500 mt-2">
          Waiting for vendor to start the job before live tracking begins.
        </p>
      )}
    </div>
  );
}
