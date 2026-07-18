import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/customer/bookings?phone=9999999999
// Returns every Lead + its Booking/Payment/Invoice status for that phone number.
// (Full session-based auth can replace the phone param once NextAuth phone-OTP
// login is wired end-to-end; this keeps the dashboard usable in the meantime.)
export async function GET(req: NextRequest) {
  const phone = req.nextUrl.searchParams.get("phone");
  if (!phone) return NextResponse.json({ error: "phone is required" }, { status: 400 });

  const leads = await prisma.lead.findMany({
    where: { customerPhone: phone },
    include: {
      category: true,
      location: true,
      assignedVendor: { select: { businessName: true, phone: true, rating: true } },
      booking: { include: { payment: true, invoice: true, review: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(leads);
}
