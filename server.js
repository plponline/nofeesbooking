/**
 * Custom server - REPLACES `next start` in production.
 * Needed because Next.js App Router API routes cannot hold a persistent
 * WebSocket connection open; Socket.io needs a raw HTTP server it can
 * attach to directly.
 *
 * package.json scripts should point here instead of the default Next.js
 * scripts once this file is added:
 *   "dev": "node server.js",
 *   "start": "NODE_ENV=production node server.js"
 */
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    path: "/api/socket",
    cors: { origin: process.env.NEXT_PUBLIC_SITE_URL || "*" },
  });

  io.on("connection", (socket) => {
    // Customer tracking page joins a room scoped to their booking
    socket.on("join-booking", (bookingId) => {
      socket.join(`booking:${bookingId}`);
    });

    socket.on("disconnect", () => {
      // no-op, room membership is cleaned up automatically
    });
  });

  // Make the io instance reachable from API routes via a global
  // (Next.js API routes run in the same Node process as this server).
  global.__socketIO = io;

  const port = process.env.PORT || 3000;
  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port} (Socket.io attached at /api/socket)`);
  });
});
