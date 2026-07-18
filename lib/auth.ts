import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

/**
 * Auth setup for the platform:
 * - ADMIN logs in with phone + password (or swap for magic link/Google later)
 * - VENDOR / CUSTOMER log in via phone OTP (OTP verification wired to MSG91,
 *   matching the existing DHL/GatiBooking SMS setup) - the "otp" credential
 *   below assumes OTP was already verified upstream by an /api/auth/send-otp
 *   + /api/auth/verify-otp pair before this provider is called.
 */
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      id: "admin-password",
      name: "Admin Login",
      credentials: {
        phone: { label: "Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials.password) return null;

        const user = await prisma.user.findUnique({ where: { phone: credentials.phone } });
        if (!user || user.role !== "ADMIN" || !user.passwordHash) return null;

        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, name: user.name, role: user.role } as any;
      },
    }),
    CredentialsProvider({
      id: "phone-otp",
      name: "Phone OTP",
      credentials: {
        phone: { label: "Phone", type: "text" },
        otpVerified: { label: "OTP Verified", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || credentials.otpVerified !== "true") return null;

        const user = await prisma.user.findUnique({
          where: { phone: credentials.phone },
          include: { vendor: true },
        });
        if (!user) return null;

        return {
          id: user.id,
          name: user.name,
          role: user.role,
          vendorId: user.vendor?.id ?? null,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.vendorId = (user as any).vendorId;
      }
      return token;
    },
    async session({ session, token }) {
      (session.user as any).role = token.role;
      (session.user as any).vendorId = token.vendorId;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
