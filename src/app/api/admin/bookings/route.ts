import { NextResponse } from "next/server";

export async function GET() { return NextResponse.json({ error: "Admin panel is currently paused." }, { status: 403 }); }

/* ============================================================================
 * ORIGINAL DATABASE ROUTE (Preserved as line comments for future use)
 * ============================================================================ */
// import { NextResponse } from "next/server";
// import { isAdminAuthenticated } from "@/lib/auth";
// import { BOOKING_STATUSES } from "@/lib/constants";
// import { prisma } from "@/lib/prisma";
//
// export const dynamic = "force-dynamic";
//
// export async function GET(req: Request) {
//   if (!(await isAdminAuthenticated())) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }
//
//   try {
//     const { searchParams } = new URL(req.url);
//     const statusParam = searchParams.get("status");
//     const validStatus =
//       statusParam &&
//       (BOOKING_STATUSES as readonly string[]).includes(statusParam)
//         ? statusParam
//         : undefined;
//
//     const allBookings = await prisma.booking.findMany({
//       include: {
//         service: {
//           select: {
//             id: true,
//             nameEn: true,
//             namePa: true,
//             category: true,
//           },
//         },
//       },
//       orderBy: [{ createdAt: "desc" }],
//     });
//
//     const stats = allBookings.reduce(
//       (acc, b) => {
//         acc.total += 1;
//         if (b.status === "PENDING") acc.pending += 1;
//         if (b.status === "CONFIRMED") acc.confirmed += 1;
//         if (b.status === "COMPLETED") acc.completed += 1;
//         if (b.status !== "CANCELLED") acc.revenue += b.priceInr;
//         return acc;
//       },
//       { total: 0, pending: 0, confirmed: 0, completed: 0, revenue: 0 }
//     );
//
//     const bookings = validStatus
//       ? allBookings.filter((b) => b.status === validStatus)
//       : allBookings;
//
//     return NextResponse.json({ bookings, stats });
//   } catch (error) {
//     console.error("GET /api/admin/bookings failed:", error);
//     return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
//   }
// }
