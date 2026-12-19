import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { salonContentSchema } from "@/lib/content-schema";
import {
  StorageConfigError,
  getStorageMeta,
  loadSalonContent,
  saveSalonContent,
} from "@/lib/content-store";
import type { SalonContent } from "@/lib/types";

export const dynamic = "force-dynamic";

const updatePayloadSchema = z.object({
  content: salonContentSchema,
  commitMessage: z.string().trim().max(120).optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await loadSalonContent();
    return NextResponse.json(
      { content, storage: getStorageMeta() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/admin/content failed:", error);
    return NextResponse.json(
      { error: "Could not load salon content." },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawText = await req.text();
    if (rawText.length > 400_000) {
      return NextResponse.json(
        { error: "Payload too large (max 400 KB)." },
        { status: 413 }
      );
    }

    let body: unknown;
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = updatePayloadSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const field = first?.path?.join(".") || "field";
      return NextResponse.json(
        { error: `${field}: ${first?.message || "Invalid content."}` },
        { status: 400 }
      );
    }

    const saved = await saveSalonContent(
      parsed.data.content as SalonContent,
      parsed.data.commitMessage
    );

    return NextResponse.json(
      {
        ok: true,
        content: saved.content,
        storage: saved.storage,
        commitUrl: saved.commitUrl,
        sha: saved.sha,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof StorageConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("PUT /api/admin/content failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not save changes. Please try again.",
      },
      { status: 500 }
    );
  }
}
