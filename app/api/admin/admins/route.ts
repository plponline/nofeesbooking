import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/admins - list all ADMIN-role users
export async function GET() {
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true, name: true, phone: true, email: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(admins);
}

// POST /api/admin/admins - create a new admin/team member login
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, phone, email, password } = body;

  if (!name || !phone || !password) {
    return NextResponse.json({ error: "name, phone and password are required" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing) {
    return NextResponse.json({ error: "A user with this phone number already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.create({
    data: { name, phone, email, passwordHash, role: "ADMIN" },
    select: { id: true, name: true, phone: true, email: true },
  });

  return NextResponse.json(admin, { status: 201 });
}
