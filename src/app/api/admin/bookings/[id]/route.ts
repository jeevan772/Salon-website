import { NextResponse } from "next/server";

export async function PATCH() { return NextResponse.json({ error: "Admin panel is currently paused." }, { status: 403 }); }
export async function DELETE() { return NextResponse.json({ error: "Admin panel is currently paused." }, { status: 403 }); }

/* ============================================================================
 * ORIGINAL DATABASE ROUTE (Preserved as line comments for future use)
 * ============================================================================ */
// import { NextResponse } from "next/server";
// import { z } from "zod";
// import { Prisma } from "@prisma/client";
// import { isAdminAuthenticated } from "@/lib/auth";
// import { BOOKING_STATUSES } from "@/lib/constants";
// import { prisma } from "@/lib/prisma";
//
// const statusSchema = z.object({
//   status: z.enum(BOOKING_STATUSES as unknown as [string, ...string[]]),
// });
//
// export async function PATCH(
//   req: Request,
//   context: { params: Promise<{ id: string }> }
// ) {
//   if (!(await isAdminAuthenticated())) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }
//
//   const { id } = await context.params;
//   const body = await req.json().catch(() => null);
//   const parsed = statusSchema.safeParse(body);
//   if (!parsed.success) {
//     return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
//   }
//
//   try {
//     const updated = await prisma.booking.update({
//       where: { id },
//       data: { status: parsed.data.status },
//       include: {
//         service: {
//           select: { id: true, nameEn: true, namePa: true, category: true },
//         },
//       },
//     });
//     return NextResponse.json({ booking: updated });
//   } catch (error) {
//     if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
//       return NextResponse.json({ error: "Booking not found." }, { status: 404 });
//     }
//     console.error("PATCH /api/admin/bookings/[id] failed:", error);
//     return NextResponse.json({ error: "Could not update booking." }, { status: 500 });
//   }
// }
//
// export async function DELETE(
//   _req: Request,
//   context: { params: Promise<{ id: string }> }
// ) {
//   if (!(await isAdminAuthenticated())) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }
//
//   const { id } = await context.params;
//   try {
//     await prisma.booking.delete({ where: { id } });
//     return NextResponse.json({ ok: true });
//   } catch (error) {
//     if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
//       return NextResponse.json({ error: "Booking not found." }, { status: 404 });
//     }
//     console.error("DELETE /api/admin/bookings/[id] failed:", error);
//     return NextResponse.json({ error: "Could not delete booking." }, { status: 500 });
//   }
// }
