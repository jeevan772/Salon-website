import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TIME_SLOTS, getMaxChairsPerSlot } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") ?? "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date format (YYYY-MM-DD)" }, { status: 400 });
  }

  try {
    const maxPerSlot = getMaxChairsPerSlot();
    const rows = await prisma.booking.groupBy({
      by: ["timeSlot"],
      where: {
        date,
        status: { not: "CANCELLED" },
      },
      _count: {
        id: true,
      },
    });

    const counts: Record<string, number> = {};
    for (const slot of TIME_SLOTS) {
      counts[slot] = 0;
    }
    for (const row of rows) {
      counts[row.timeSlot] = row._count.id;
    }

    return NextResponse.json({ date, counts, maxPerSlot });
  } catch (error) {
    console.error("GET /api/availability failed:", error);
    return NextResponse.json({ error: "Could not load availability" }, { status: 500 });
  }
}
