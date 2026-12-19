import { SalonExperience } from "@/components/SalonExperience";
import { DEFAULT_SERVICES } from "@/lib/default-services";
import type { ServiceItem } from "@/lib/types";

export const dynamic = "force-static";

function buildStaticServices(): ServiceItem[] {
  return DEFAULT_SERVICES.map((s, idx) => ({
    ...s,
    id: `service-${idx + 1}`,
  }));
}

export default function HomePage() {
  const services = buildStaticServices();
  // Database & Admin mode intentionally disabled (WhatsApp booking active).
  // When needed in the future, uncomment the Prisma block below and set dbReady={true}.
  return <SalonExperience services={services} dbReady={false} />;
}

/* ============================================================================
 * FUTURE DATABASE MODE (Uncomment below when PostgreSQL is connected again)
 * ============================================================================ */
// import { prisma } from "@/lib/prisma";
// import { SalonExperience } from "@/components/SalonExperience";
// import { DEFAULT_SERVICES } from "@/lib/default-services";
// import type { ServiceItem } from "@/lib/types";
//
// export const dynamic = "force-dynamic";
//
// function buildPreviewServices(): ServiceItem[] {
//   return DEFAULT_SERVICES.map((s, idx) => ({
//     ...s,
//     id: `preview-${idx + 1}`,
//   }));
// }
//
// export default async function HomePage() {
//   let services: ServiceItem[] = [];
//   let dbReady = true;
//
//   try {
//     const dbServices = await prisma.service.findMany({
//       where: { active: true },
//       orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
//       select: {
//         id: true,
//         category: true,
//         nameEn: true,
//         namePa: true,
//         descEn: true,
//         descPa: true,
//         priceInr: true,
//         durationMin: true,
//         featured: true,
//         active: true,
//         sortOrder: true,
//       },
//     });
//
//     if (dbServices.length > 0) {
//       services = dbServices;
//     } else {
//       const totalCount = await prisma.service.count();
//       if (totalCount === 0) {
//         dbReady = false;
//         services = buildPreviewServices();
//       }
//     }
//   } catch (error) {
//     console.error("HomePage DB read failed; falling back to default menu:", error);
//     dbReady = false;
//     services = buildPreviewServices();
//   }
//
//   return <SalonExperience services={services} dbReady={dbReady} />;
// }
