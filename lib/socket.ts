import type { Server } from "socket.io";

declare global {
  // eslint-disable-next-line no-var
  var __socketIO: Server | undefined;
}

/**
 * Returns the Socket.io server instance attached in server.js, or null
 * if running under `next dev`/`next start` directly without the custom
 * server (in which case live-location emits are silently skipped and
 * the tracking page falls back to its polling interval).
 */
export function getSocketServer(): Server | null {
  return global.__socketIO ?? null;
}

/**
 * Emits a vendor's updated GPS position to everyone watching that booking.
 */
export function emitVendorLocation(bookingId: string, payload: { lat: number; lng: number; heading?: number }) {
  const io = getSocketServer();
  if (!io) return;
  io.to(`booking:${bookingId}`).emit("vendor-location", payload);
}
