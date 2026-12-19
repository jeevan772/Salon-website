import type { ServiceItem } from "./types";

export const STUDIO_INTERIOR_IMAGE = "/images/salon-interior.jpg";

/**
 * Maps a service to its real salon photo without requiring any database column.
 */
export function getServiceImage(
  service: Pick<ServiceItem, "category" | "nameEn" | "imageUrl">
): string | undefined {
  if (service.imageUrl) return service.imageUrl;

  const cat = service.category.toUpperCase();
  const name = service.nameEn.toLowerCase();

  if (cat === "SKIN" || /facial|gold|skin|radiance/.test(name)) {
    return "/images/gold-facial.jpg";
  }

  if (cat === "NAILS" || /nail|manicure|pedicure/.test(name)) {
    return "/images/luxury-nails.jpg";
  }

  if (cat === "GROOMING" || /fade|beard|mustache|shave/.test(name)) {
    return "/images/royal-grooming.jpg";
  }

  if (
    cat === "HAIR" &&
    /cut|blowout|layer|precision|style/.test(name) &&
    !/balayage|color|keratin/.test(name)
  ) {
    return "/images/hair-blowout.jpg";
  }

  return undefined;
}

/**
 * Picks optimal object-position so faces/hairstyles/nails are centered cleanly.
 */
export function getServiceImagePosition(imageUrl: string): string {
  if (imageUrl.includes("luxury-nails")) return "object-center";
  if (imageUrl.includes("salon-interior")) return "object-center";
  if (imageUrl.includes("gold-facial")) return "object-[50%_22%]";
  if (imageUrl.includes("royal-grooming")) return "object-[50%_20%]";
  return "object-[50%_18%]";
}
