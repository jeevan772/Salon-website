import type { ServiceItem } from "./types";

export const STUDIO_INTERIOR_IMAGE = "/images/salon-interior.jpg";

export function getServiceImage(
  service: Pick<ServiceItem, "category" | "nameEn" | "imageUrl">
): string | undefined {
  const custom = (service.imageUrl ?? "").trim();
  if (custom) return custom;

  const cat = service.category.toUpperCase();
  const name = service.nameEn.toLowerCase();

  // Only fall back when the photo genuinely matches the service type.
  // Unmatched services cleanly show the gold scissors icon until owner pastes a photo link in /admin.
  if (cat === "SKIN" && /facial|gold|hydra|radiance/.test(name)) {
    return "/images/gold-facial.jpg";
  }

  if (cat === "NAILS" || /nail|manicure|pedicure/.test(name)) {
    return "/images/luxury-nails.jpg";
  }

  if (
    cat === "GROOMING" &&
    /boys|men|fade|beard|mustache|moustache|shave/.test(name) &&
    !/female|massage|combo|bmh/.test(name)
  ) {
    return "/images/royal-grooming.jpg";
  }

  if (
    cat === "HAIR" &&
    /cut|blow\s*dry|blowout|layer|bob|precision/.test(name) &&
    !/balayage|color|highlight|keratin|smooth|rebond|botox|nano|spa|polish|wash/.test(name)
  ) {
    return "/images/hair-blowout.jpg";
  }

  if (cat === "ACADEMY" || /student|course|academy|training/.test(name)) {
    return "/images/salon-interior.jpg";
  }

  return undefined;
}

export function getServiceImagePosition(imageUrl: string): string {
  if (imageUrl.includes("luxury-nails")) return "object-center";
  if (imageUrl.includes("salon-interior")) return "object-center";
  if (imageUrl.includes("gold-facial")) return "object-[50%_22%]";
  if (imageUrl.includes("royal-grooming")) return "object-[50%_20%]";
  if (imageUrl.includes("hair-blowout")) return "object-[50%_18%]";
  return "object-center";
}
