import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/commission-settings - list per-category commission %
export async function GET() {
  const settings = await prisma.commissionSetting.findMany({ include: { category: true } });
  const categories = await prisma.category.findMany({ where: { status: "ACTIVE" } });

  // Include categories that don't have an explicit setting yet (falls back to 10% default)
  const merged = categories.map((cat) => {
    const existing = settings.find((s) => s.categoryId === cat.id);
    return {
      categoryId: cat.id,
      categoryName: cat.name,
      commissionPct: existing?.commissionPct ?? 10,
      isDefault: !existing,
    };
  });

  return NextResponse.json(merged);
}

// POST /api/admin/commission-settings - upsert a category's commission %
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { categoryId, commissionPct } = body;

  if (!categoryId || commissionPct == null) {
    return NextResponse.json({ error: "categoryId and commissionPct are required" }, { status: 400 });
  }

  const setting = await prisma.commissionSetting.upsert({
    where: { categoryId },
    create: { categoryId, commissionPct },
    update: { commissionPct },
  });

  return NextResponse.json(setting);
}
