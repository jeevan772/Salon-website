import { NextResponse } from "next/server";

export async function GET() { return NextResponse.json({ error: "Admin panel is currently paused." }, { status: 403 }); }
export async function POST() { return NextResponse.json({ error: "Admin panel is currently paused." }, { status: 403 }); }

/* ============================================================================
 * ORIGINAL DATABASE ROUTE (Preserved as line comments for future use)
 * ============================================================================ */
// import { NextResponse } from "next/server";
// import { z } from "zod";
// import { isAdminAuthenticated } from "@/lib/auth";
// import { SERVICE_CATEGORIES } from "@/lib/constants";
// import { prisma } from "@/lib/prisma";
//
// export const dynamic = "force-dynamic";
//
// const serviceCreateSchema = z.object({
//   category: z.enum(SERVICE_CATEGORIES as unknown as [string, ...string[]]),
//   nameEn: z.string().trim().min(2).max(100),
//   namePa: z.string().trim().min(1).max(120),
//   descEn: z.string().trim().min(4).max(300),
//   descPa: z.string().trim().min(1).max(350),
//   priceInr: z.coerce.number().int().min(50).max(500000),
//   durationMin: z.coerce.number().int().min(10).max(600),
//   featured: z.boolean().optional().default(false),
//   active: z.boolean().optional().default(true),
//   sortOrder: z.coerce.number().int().min(0).max(999).optional().default(10),
// });
//
// export async function GET() {
//   if (!(await isAdminAuthenticated())) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }
//
//   try {
//     const services = await prisma.service.findMany({
//       orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
//     });
//     return NextResponse.json({ services });
//   } catch (error) {
//     console.error("GET /api/admin/services failed:", error);
//     return NextResponse.json({ error: "Failed to load services." }, { status: 500 });
//   }
// }
//
// export async function POST(req: Request) {
//   if (!(await isAdminAuthenticated())) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }
//
//   try {
//     const body = await req.json().catch(() => null);
//     const parsed = serviceCreateSchema.safeParse(body);
//     if (!parsed.success) {
//       return NextResponse.json(
//         { error: parsed.error.issues[0]?.message || "Invalid service details." },
//         { status: 400 }
//       );
//     }
//
//     const service = await prisma.service.create({ data: parsed.data });
//     return NextResponse.json({ service }, { status: 201 });
//   } catch (error) {
//     console.error("POST /api/admin/services failed:", error);
//     return NextResponse.json({ error: "Could not create service." }, { status: 500 });
//   }
// }
