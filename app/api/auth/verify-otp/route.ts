import { NextRequest, NextResponse } from "next/server";
import { otpStore } from "@/lib/otpStore";

// POST /api/auth/verify-otp
// Body: { phone: string, otp: string }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { phone, otp } = body;

  if (!phone || !otp) {
    return NextResponse.json({ error: "phone and otp are required" }, { status: 400 });
  }

  const record = otpStore.get(phone);
  if (!record || record.code !== otp || Date.now() > record.expiresAt) {
    return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
  }

  otpStore.delete(phone); // one-time use
  return NextResponse.json({ verified: true });
}
