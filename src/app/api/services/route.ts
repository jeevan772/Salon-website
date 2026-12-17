import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ services });
  } catch (error) {
    console.error("GET /api/services failed:", error);
    return NextResponse.json(
      { error: "Failed to load services. Check database setup." },
      { status: 500 }
    );
  }
}
