import { NextResponse } from "next/server";
import { loadSalonContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await loadSalonContent();
  return NextResponse.json(content, {
    headers: { "Cache-Control": "no-store" },
  });
}
