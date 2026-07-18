import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


const KNOWN_KEYS = ["site_name", "support_phone", "support_email", "default_broadcast_radius_km"];

// GET /api/admin/settings - returns all known settings, falling back to empty string
export async function GET() {
  const settings = await prisma.siteSetting.findMany();
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));

  return NextResponse.json(
    Object.fromEntries(KNOWN_KEYS.map((key) => [key, map[key] ?? ""]))
  );
}

// POST /api/admin/settings - upsert one or more key-value settings
export async function POST(req: NextRequest) {
  const body = await req.json(); // { site_name: "...", support_phone: "..." }

  const entries = Object.entries(body).filter(([key]) => KNOWN_KEYS.includes(key));

  await Promise.all(
    entries.map(([key, value]) =>
      prisma.siteSetting.upsert({
        where: { key },
        create: { key, value: String(value) },
        update: { value: String(value) },
      })
    )
  );

  return NextResponse.json({ updated: true });
}
