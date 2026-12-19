import { z } from "zod";
import { SERVICE_CATEGORIES, normalizeWhatsAppDigits } from "./constants";
import type { ImagePosition, SalonInfo } from "./types";

export const BUILTIN_SALON_IMAGES: readonly { label: string; url: string }[] = [
  { label: "Hair Blowout", url: "/images/hair-blowout.jpg" },
  { label: "Royal Grooming", url: "/images/royal-grooming.jpg" },
  { label: "Nail Art", url: "/images/luxury-nails.jpg" },
  { label: "24K Gold Facial", url: "/images/gold-facial.jpg" },
  { label: "Salon Interior", url: "/images/salon-interior.jpg" },
] as const;

export const IMAGE_POSITIONS: readonly { value: ImagePosition; labelEn: string; labelPa: string }[] = [
  { value: "object-[50%_18%]", labelEn: "Face / Top Focus", labelPa: "ਚਿਹਰਾ / ਉੱਪਰਲਾ ਹਿੱਸਾ" },
  { value: "object-[50%_20%]", labelEn: "Portrait Upper", labelPa: "ਪੋਰਟਰੇਟ ਉੱਪਰ" },
  { value: "object-[50%_22%]", labelEn: "Facial Focus", labelPa: "ਫੇਸ਼ੀਅਲ ਫੋਕਸ" },
  { value: "object-center", labelEn: "Center", labelPa: "ਵਿਚਕਾਰ (Center)" },
  { value: "object-top", labelEn: "Top Edge", labelPa: "ਬਿਲਕੁਲ ਉੱਪਰ" },
  { value: "object-bottom", labelEn: "Bottom Edge", labelPa: "ਹੇਠਲਾ ਹਿੱਸਾ" },
] as const;

/**
 * Safely validates and normalizes user-entered image links.
 * Supports:
 * - Relative local paths like `/images/hair-blowout.jpg`
 * - Direct `https://` or `http://` URLs (ImgBB, Postimages, GitHub raw, CDN, etc.)
 * - Google Drive share links (auto-converted to direct thumbnail URL)
 * - Dropbox share links (`dl=0` auto-converted to `raw=1`)
 * Blocks dangerous schemes (`javascript:`, `data:`, `vbscript:`, `//`, `..`).
 */
export function normalizeImageUrl(raw: string | undefined | null): {
  ok: boolean;
  value: string;
  converted?: boolean;
  warning?: string;
  error?: string;
} {
  const input = (raw ?? "").trim();
  if (!input) return { ok: true, value: "" };

  if (input.startsWith("/")) {
    if (input.startsWith("//") || input.includes("..") || /\s/.test(input)) {
      return { ok: false, value: "", error: "Invalid local image path." };
    }
    return { ok: true, value: input };
  }

  let candidate = input;
  let converted = false;

  // Google Drive: /file/d/<ID>/view or ?id=<ID>
  const gdriveFileMatch = /^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i.exec(
    candidate
  );
  const gdriveIdParam =
    /^https?:\/\/drive\.google\.com\/(?:open|uc)\?.*?\bid=([a-zA-Z0-9_-]+)/i.exec(candidate);
  const gdriveId = gdriveFileMatch?.[1] || gdriveIdParam?.[1];
  if (gdriveId) {
    candidate = `https://drive.google.com/thumbnail?id=${gdriveId}&sz=w1600`;
    converted = true;
  }

  // Dropbox share link -> raw image stream
  if (/^https?:\/\/(?:www\.)?dropbox\.com\//i.test(candidate)) {
    try {
      const u = new URL(candidate);
      if (u.searchParams.get("dl") === "0") {
        u.searchParams.delete("dl");
        u.searchParams.set("raw", "1");
        candidate = u.toString();
        converted = true;
      } else if (!u.searchParams.has("raw")) {
        u.searchParams.set("raw", "1");
        candidate = u.toString();
        converted = true;
      }
    } catch {
      // Leave to URL check below
    }
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return {
        ok: false,
        value: "",
        error: "Only https://, http://, or /images/... photo links are allowed.",
      };
    }
    const warning =
      parsed.protocol === "http:"
        ? "Using http:// may be blocked on HTTPS sites. Prefer https:// links."
        : undefined;
    return { ok: true, value: parsed.toString(), converted, warning };
  } catch {
    return {
      ok: false,
      value: "",
      error: "Please enter a valid image URL (starting with https:// or /images/).",
    };
  }
}

export function resolveMapsUrl(salon: Pick<SalonInfo, "mapsUrl" | "addressEn">): string {
  const custom = (salon.mapsUrl ?? "").trim();
  if (custom && /^https?:\/\//i.test(custom)) return custom;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    salon.addressEn || "Jalalabad (W), Punjab, India"
  )}`;
}

const safeImageUrlSchema = z
  .string()
  .trim()
  .max(600, "Image link is too long.")
  .optional()
  .default("")
  .transform((val, ctx) => {
    const res = normalizeImageUrl(val);
    if (!res.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: res.error || "Invalid image URL.",
      });
      return z.NEVER;
    }
    return res.value;
  });

const safeMapsUrlSchema = z
  .string()
  .trim()
  .max(600)
  .optional()
  .default("")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Google Maps link must start with https:// or http://" }
  );

const statItemSchema = z.object({
  value: z.string().trim().min(1).max(24),
  label: z.string().trim().min(1).max(40),
});

export const salonInfoSchema = z.object({
  name: z.string().trim().min(2).max(60),
  phoneDisplay: z.string().trim().min(7).max(30),
  whatsappDigits: z
    .string()
    .trim()
    .min(10)
    .max(20)
    .transform((v) => normalizeWhatsAppDigits(v) || "919613122420"),
  addressEn: z.string().trim().min(4).max(220),
  addressPa: z.string().trim().min(2).max(260),
  hoursEn: z.string().trim().min(3).max(120),
  hoursPa: z.string().trim().min(2).max(160),
  mapsUrl: safeMapsUrlSchema,
  taglineEn: z.string().trim().min(2).max(160),
  taglinePa: z.string().trim().min(2).max(200),
  announcementEn: z.string().trim().max(180).optional().default(""),
  announcementPa: z.string().trim().max(220).optional().default(""),
  studioEyebrowEn: z.string().trim().min(2).max(80),
  studioEyebrowPa: z.string().trim().min(2).max(100),
  studioTitleEn: z.string().trim().min(2).max(120),
  studioTitlePa: z.string().trim().min(2).max(140),
  studioDescEn: z.string().trim().min(4).max(380),
  studioDescPa: z.string().trim().min(2).max(440),
  studioImageUrl: safeImageUrlSchema,
  beforeImageUrl: safeImageUrlSchema,
  afterImageUrl: safeImageUrlSchema,
  statsEn: z.array(statItemSchema).min(1).max(6),
  statsPa: z.array(statItemSchema).min(1).max(6),
});

export const serviceItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  category: z.enum(SERVICE_CATEGORIES as unknown as [string, ...string[]]),
  audience: z.enum(["UNISEX", "MEN", "WOMEN"]).optional().default("UNISEX"),
  nameEn: z.string().trim().min(2, "English name is required.").max(100),
  namePa: z.string().trim().min(1, "Punjabi name is required.").max(120),
  descEn: z.string().trim().min(2, "English description is required.").max(320),
  descPa: z.string().trim().min(1, "Punjabi description is required.").max(380),
  priceInr: z.coerce.number().int().min(0).max(500000),
  durationMin: z.coerce.number().int().min(5).max(600),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
  imageUrl: safeImageUrlSchema,
});

export const lookCardSchema = z.object({
  id: z.string().trim().min(1).max(80),
  num: z.string().trim().min(1).max(6),
  titleEn: z.string().trim().min(2).max(80),
  titlePa: z.string().trim().min(1).max(100),
  tag: z.string().trim().min(1).max(40),
  imageUrl: safeImageUrlSchema,
  pos: z
    .enum([
      "object-center",
      "object-[50%_18%]",
      "object-[50%_20%]",
      "object-[50%_22%]",
      "object-top",
      "object-bottom",
    ])
    .default("object-center"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
});

export const salonContentSchema = z.object({
  updatedAt: z.string().optional().default(""),
  salon: salonInfoSchema,
  services: z.array(serviceItemSchema).max(100),
  signatureLooks: z.array(lookCardSchema).max(30),
});
