import { SalonExperience } from "@/components/SalonExperience";
import { loadSalonContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await loadSalonContent();
  return <SalonExperience content={content} />;
}
