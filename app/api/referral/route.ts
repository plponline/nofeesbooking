import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


function generateCode(name: string) {
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${name.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, "X")}${suffix}`;
}

// GET /api/referral?userId=xxx - get or create this user's referral code
export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

  let referral = await prisma.referral.findFirst({
    where: { referrerUserId: userId, refereePhone: "" },
  });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (!referral) {
    referral = await prisma.referral.create({
      data: { referrerUserId: userId, refereePhone: "", code: generateCode(user.name) },
    });
  }

  const completedCount = await prisma.referral.count({
    where: { referrerUserId: userId, status: { in: ["COMPLETED", "REWARDED"] } },
  });

  return NextResponse.json({ code: referral.code, completedReferrals: completedCount });
}

// POST /api/referral/apply - new user signs up with a referral code
// Body: { code, refereePhone }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { code, refereePhone } = body;

  if (!code || !refereePhone) {
    return NextResponse.json({ error: "code and refereePhone are required" }, { status: 400 });
  }

  const referralTemplate = await prisma.referral.findUnique({ where: { code } });
  if (!referralTemplate) return NextResponse.json({ error: "Invalid referral code" }, { status: 404 });

  const tracking = await prisma.referral.create({
    data: {
      referrerUserId: referralTemplate.referrerUserId,
      refereePhone,
      code: `${code}-${Date.now()}`, // unique tracking row per referee, distinct from the shareable code
      status: "PENDING",
    },
  });

  return NextResponse.json(tracking, { status: 201 });
}
