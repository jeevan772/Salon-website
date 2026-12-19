import { PrismaClient } from "@prisma/client";
import { DEFAULT_SERVICES } from "../src/lib/default-services";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.service.count();
  if (existing > 0) {
    console.log(`Seed skipped: ${existing} services already exist.`);
    return;
  }

  await prisma.service.createMany({
    data: DEFAULT_SERVICES,
  });

  console.log(`Seeded ${DEFAULT_SERVICES.length} services for SANDEEP KAMBOJ.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
