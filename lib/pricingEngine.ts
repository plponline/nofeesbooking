import { prisma } from "@/lib/prisma";

export interface PriceEstimateInput {
  categoryId: string;
  vehicleType: string;
  distanceKm: number;
  weightKg?: number;
  laborCount?: number;
  laborRatePerPerson?: number;
}

export interface PriceBreakdown {
  baseFare: number;
  distanceCharge: number;
  weightCharge: number;
  laborCharge: number;
  total: number;
  minChargeApplied: boolean;
}

const DEFAULT_LABOR_RATE = 500; // per-person default, editable via input

/**
 * Calculates an estimated price using the admin-configured PricingRule
 * for a Category + VehicleType combination. Used by:
 * - the public Moving Cost Estimator widget on category/location pages
 * - as a suggested starting point when a vendor drafts a Quotation
 */
export async function calculateEstimate(input: PriceEstimateInput): Promise<PriceBreakdown | null> {
  const rule = await prisma.pricingRule.findFirst({
    where: {
      categoryId: input.categoryId,
      vehicleType: input.vehicleType as any,
      status: "ACTIVE",
    },
  });

  if (!rule) return null;

  const billableKm = Math.max(0, input.distanceKm - rule.includedKm);
  const distanceCharge = billableKm * rule.perKmRate;

  const weightCharge = rule.perKgRate && input.weightKg ? rule.perKgRate * input.weightKg : 0;

  const laborCharge =
    (input.laborCount ?? 0) * (input.laborRatePerPerson ?? DEFAULT_LABOR_RATE);

  const rawTotal = rule.baseFare + distanceCharge + weightCharge + laborCharge;
  const total = Math.max(rawTotal, rule.minCharge);

  return {
    baseFare: rule.baseFare,
    distanceCharge,
    weightCharge,
    laborCharge,
    total,
    minChargeApplied: total === rule.minCharge && rawTotal < rule.minCharge,
  };
}
