import { prisma } from "@/lib/prisma";
import { SalonExperience } from "@/components/SalonExperience";
import type { ServiceItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let services: ServiceItem[] = [];
  let dbReady = true;

  try {
    services = await prisma.service.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        category: true,
        nameEn: true,
        namePa: true,
        descEn: true,
        descPa: true,
        priceInr: true,
        durationMin: true,
        featured: true,
        active: true,
        sortOrder: true,
      },
    });
  } catch (error) {
    console.error("HomePage DB read failed. Run `npm run db:setup`:", error);
    dbReady = false;
  }

  return <SalonExperience services={services} dbReady={dbReady} />;
}
