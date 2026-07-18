import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enqueueLeadDispatch } from "@/lib/queue";

// POST /api/leads - customer submits a booking request (from category/location page's lead form)
export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    customerName,
    customerPhone,
    categoryId,
    locationId,
    pickupAddress,
    dropAddress,
    pickupLat,
    pickupLng,
    scheduledDate,
    notes,
  } = body;

  if (!customerName || !customerPhone || !categoryId || !locationId || !pickupAddress) {
    return NextResponse.json(
      { error: "customerName, customerPhone, categoryId, locationId and pickupAddress are required" },
      { status: 400 }
    );
  }

  const lead = await prisma.lead.create({
    data: {
      customerName,
      customerPhone,
      categoryId,
      locationId,
      pickupAddress,
      dropAddress,
      pickupLat,
      pickupLng,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
      notes,
      status: "NEW",
    },
  });

  await enqueueLeadDispatch(lead.id);

  return NextResponse.json(
    { leadId: lead.id, status: lead.status, message: "We are finding nearby verified vendors for you." },
    { status: 201 }
  );
}
