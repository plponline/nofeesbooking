import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/notifications/register-device
// Body: { userId, token, platform: "android" | "ios" }
// Called by the Flutter Customer/Vendor App right after login and whenever
// the FCM token refreshes.
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { userId, token, platform } = body;

  if (!userId || !token || !platform) {
    return NextResponse.json({ error: "userId, token and platform are required" }, { status: 400 });
  }

  const device = await prisma.deviceToken.upsert({
    where: { token },
    create: { userId, token, platform },
    update: { userId, platform },
  });

  return NextResponse.json(device, { status: 201 });
}
