import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const serviceCount = await prisma.service.count({ where: { active: true } });
    return NextResponse.json({
      status: "ok",
      database: "connected",
      activeServices: serviceCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("GET /api/health failed:", error);
    return NextResponse.json(
      {
        status: "error",
        database: "unreachable",
        hint: "Run npm run db:setup and check DATABASE_URL in .env",
      },
      { status: 503 }
    );
  }
}
