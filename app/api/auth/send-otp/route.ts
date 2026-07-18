import { NextRequest, NextResponse } from "next/server";
import { otpStore } from "@/lib/otpStore";

// POST /api/auth/send-otp
// Body: { phone: string }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { phone } = body;

  if (!phone) return NextResponse.json({ error: "phone is required" }, { status: 400 });

  const code = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(phone, { code, expiresAt: Date.now() + 5 * 60 * 1000 });

  // Send via MSG91 - matches the SMS provider already used for DHL/GatiBooking
  await fetch(`https://control.msg91.com/api/v5/otp?otp=${code}&mobile=91${phone}`, {
    method: "POST",
    headers: {
      authkey: process.env.MSG91_AUTH_KEY || "",
      "Content-Type": "application/json",
    },
  }).catch((err) => console.error("MSG91 send failed:", err));

  return NextResponse.json({ sent: true });
}
