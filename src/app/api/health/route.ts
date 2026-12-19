import { NextResponse } from "next/server";
import { DEFAULT_SERVICES } from "@/lib/default-services";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: "static-whatsapp",
    database: "disabled",
    admin: "paused",
    activeServices: DEFAULT_SERVICES.length,
    timestamp: new Date().toISOString(),
  });
}


/* ============================================================================
 * ORIGINAL DATABASE ROUTE (Preserved as line comments for future use)
 * ============================================================================ */
// import { NextResponse } from "next/server";
// import { prisma } from "@/lib/prisma";
//
// export const dynamic = "force-dynamic";
//
// export async function GET() {
//   try {
//     await prisma.$queryRaw`SELECT 1`;
//     const serviceCount = await prisma.service.count({ where: { active: true } });
//     return NextResponse.json({
//       status: "ok",
//       database: "connected",
//       activeServices: serviceCount,
//       timestamp: new Date().toISOString(),
//     });
//   } catch (error) {
//     console.error("GET /api/health failed:", error);
//     return NextResponse.json(
//       {
//         status: "error",
//         database: "unreachable",
//         hint: "Run npm run db:setup and check DATABASE_URL in .env",
//       },
//       { status: 503 }
//     );
//   }
// }
