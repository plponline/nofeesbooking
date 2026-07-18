/**
 * In-memory OTP store, shared between /api/auth/send-otp and
 * /api/auth/verify-otp within the same Node process.
 *
 * PRODUCTION NOTE: swap this for Redis (already provisioned for
 * BullMQ in Module 3 - reuse the same REDIS_URL) so OTPs survive
 * server restarts and work correctly across multiple app instances
 * behind a load balancer.
 */
export const otpStore = new Map<string, { code: string; expiresAt: number }>();
