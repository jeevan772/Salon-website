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
// import { SERVICE_CATEGORIES } from "@/lib/constants";
// import { prisma } from "@/lib/prisma";
//
// const servicePatchSchema = z.object({
//   category: z.enum(SERVICE_CATEGORIES as unknown as [string, ...string[]]).optional(),
//   nameEn: z.string().trim().min(2).max(100).optional(),
//   namePa: z.string().trim().min(1).max(120).optional(),
//   descEn: z.string().trim().min(4).max(300).optional(),
//   descPa: z.string().trim().min(1).max(350).optional(),
//   priceInr: z.coerce.number().int().min(50).max(500000).optional(),
//   durationMin: z.coerce.number().int().min(10).max(600).optional(),
//   featured: z.boolean().optional(),
//   active: z.boolean().optional(),
//   sortOrder: z.coerce.number().int().min(0).max(999).optional(),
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
//   const parsed = servicePatchSchema.safeParse(body);
//   if (!parsed.success) {
//     return NextResponse.json(
//       { error: parsed.error.issues[0]?.message || "Invalid service update." },
//       { status: 400 }
//     );
//   }
//
//   try {
//     const service = await prisma.service.update({
//       where: { id },
//       data: parsed.data,
//     });
//     return NextResponse.json({ service });
//   } catch (error) {
//     if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
//       return NextResponse.json({ error: "Service not found." }, { status: 404 });
//     }
//     console.error("PATCH /api/admin/services/[id] failed:", error);
//     return NextResponse.json({ error: "Could not update service." }, { status: 500 });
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
//     await prisma.service.delete({ where: { id } });
//     return NextResponse.json({ ok: true });
//   } catch (error) {
//     if (error instanceof Prisma.PrismaClientKnownRequestError) {
//       if (error.code === "P2025") {
//         return NextResponse.json({ error: "Service not found." }, { status: 404 });
//       }
//       if (error.code === "P2003") {
//         return NextResponse.json(
//           {
//             error:
//               "This service has existing bookings and cannot be deleted. Set it to Hidden/Inactive instead.",
//           },
//           { status: 409 }
//         );
//       }
//     }
//     console.error("DELETE /api/admin/services/[id] failed:", error);
//     return NextResponse.json({ error: "Could not delete service." }, { status: 500 });
//   }
// }
