import { NextResponse } from "next/server";
import { loadSalonContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await loadSalonContent();
  const services = content.services
    .filter((s) => s.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return NextResponse.json(
    { services, mode: "github-cms-whatsapp" },
    { headers: { "Cache-Control": "no-store" } }
  );
}
