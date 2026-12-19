import { NextResponse } from "next/server";
import { getStorageMeta, loadSalonContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await loadSalonContent();
  const storage = getStorageMeta();
  const activeServices = content.services.filter((s) => s.active).length;

  return NextResponse.json(
    {
      status: "ok",
      mode: "github-cms-whatsapp",
      database: "disabled",
      admin: "enabled",
      storageMode: storage.mode,
      activeServices,
      signatureLooks: content.signatureLooks.length,
      updatedAt: content.updatedAt,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
