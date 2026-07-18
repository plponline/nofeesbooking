import { NextRequest, NextResponse } from "next/server";
import { calculateEstimate } from "@/lib/pricingEngine";

// POST /api/pricing/estimate - powers the public Moving Cost Estimator widget
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { categoryId, vehicleType, distanceKm, weightKg, laborCount } = body;

  if (!categoryId || !vehicleType || distanceKm == null) {
    return NextResponse.json(
      { error: "categoryId, vehicleType and distanceKm are required" },
      { status: 400 }
    );
  }

  const estimate = await calculateEstimate({
    categoryId,
    vehicleType,
    distanceKm,
    weightKg,
    laborCount,
  });

  if (!estimate) {
    return NextResponse.json(
      { error: "No pricing rule configured for this category/vehicle combination yet" },
      { status: 404 }
    );
  }

  return NextResponse.json(estimate);
}
