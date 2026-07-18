"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

/**
 * Connects to the Socket.io server (attached via server.js at /api/socket)
 * and joins the given booking's room to receive live vendor-location updates.
 * If the custom server isn't running (e.g. plain `next dev`), this simply
 * never receives events - pair with a polling fallback where it matters.
 */
export function useBookingTrackingSocket(bookingId: string) {
  const socketRef = useRef<Socket | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number; heading?: number } | null>(
    null
  );
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!bookingId) return;

    const socket = io({ path: "/api/socket" });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join-booking", bookingId);
    });

    socket.on("vendor-location", (payload: { lat: number; lng: number; heading?: number }) => {
      setLocation(payload);
    });

    socket.on("disconnect", () => setConnected(false));

    return () => {
      socket.disconnect();
    };
  }, [bookingId]);

  return { location, connected };
}
