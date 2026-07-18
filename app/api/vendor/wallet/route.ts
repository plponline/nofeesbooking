import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/vendor/wallet?vendorId=xxx
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  if (!vendorId) return NextResponse.json({ error: "vendorId is required" }, { status: 400 });

  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    select: { walletBalance: true },
  });
  if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

  const transactions = await prisma.walletTransaction.findMany({
    where: { vendorId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ balance: vendor.walletBalance, transactions });
}

// POST /api/vendor/wallet - vendor requests a payout (withdrawal) of their wallet balance
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { vendorId, amount, bankAccountNo, bankIfsc } = body;

  if (!vendorId || !amount || !bankAccountNo || !bankIfsc) {
    return NextResponse.json(
      { error: "vendorId, amount, bankAccountNo and bankIfsc are required" },
      { status: 400 }
    );
  }

  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
  if (vendor.walletBalance < amount) {
    return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 });
  }

  const newBalance = vendor.walletBalance - amount;

  const [payout] = await prisma.$transaction([
    prisma.payout.create({
      data: { vendorId, amount, bankAccountNo, bankIfsc, status: "PENDING" },
    }),
    prisma.vendor.update({ where: { id: vendorId }, data: { walletBalance: newBalance } }),
    prisma.walletTransaction.create({
      data: {
        vendorId,
        type: "DEBIT",
        amount,
        reason: "Payout withdrawal requested",
        balanceAfter: newBalance,
      },
    }),
  ]);

  return NextResponse.json(payout, { status: 201 });
}
