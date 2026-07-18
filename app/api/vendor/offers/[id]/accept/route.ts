import { NextRequest, NextResponse } from "next/server";
import { acceptOffer } from "@/lib/dispatch";

// POST /api/vendor/offers/[id]/accept
// Body: { vendorId: string }
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { vendorId } = body;

  if (!vendorId) {
    return NextResponse.json({ error: "vendorId is required" }, { status: 400 });
  }

  try {
    await acceptOffer(params.id, vendorId);
    return NextResponse.json({ accepted: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 409 });
  }
}
