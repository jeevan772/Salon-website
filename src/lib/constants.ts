import type { BookingStatus, ServiceCategory } from "./types";

export const SERVICE_CATEGORIES: readonly ServiceCategory[] = [
  "HAIR",
  "GROOMING",
  "SKIN",
  "BRIDAL",
] as const;

export const BOOKING_STATUSES: readonly BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
] as const;

export const TIME_SLOTS: readonly string[] = [
  "10:30 AM",
  "11:30 AM",
  "01:00 PM",
  "02:30 PM",
  "04:00 PM",
  "05:30 PM",
  "07:00 PM",
] as const;

export function getMaxChairsPerSlot(): number {
  const raw = Number(process.env.MAX_CHAIRS_PER_SLOT ?? "2");
  if (!Number.isFinite(raw) || raw < 1) return 2;
  return Math.min(20, Math.floor(raw));
}

/**
 * Returns today's date (YYYY-MM-DD) in Asia/Kolkata (IST) timezone
 * so dates never drift around midnight UTC.
 */
export function getTodayIsoIST(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function sanitizeDigits(input: string): string {
  return input.replace(/\D/g, "");
}

/**
 * Prevents CSV formula injection (=, +, -, @) and escapes quotes cleanly.
 */
export function csvEscape(value: string | number | null | undefined): string {
  let str = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function getSalonConfig() {
  const waRaw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
  return {
    name: process.env.NEXT_PUBLIC_SALON_NAME || "THE LOOKS",
    whatsappDigits: sanitizeDigits(waRaw) || "919999999999",
    phoneDisplay: process.env.NEXT_PUBLIC_SALON_PHONE || "+91 99999 99999",
    addressEn:
      process.env.NEXT_PUBLIC_SALON_ADDRESS_EN || "Main Market Road, Punjab, India",
    addressPa:
      process.env.NEXT_PUBLIC_SALON_ADDRESS_PA || "ਮੇਨ ਮਾਰਕੀਟ ਰੋਡ, ਪੰਜਾਬ, ਭਾਰਤ",
    hoursEn:
      process.env.NEXT_PUBLIC_SALON_HOURS_EN || "Open Daily · 10:00 AM – 8:30 PM",
    hoursPa:
      process.env.NEXT_PUBLIC_SALON_HOURS_PA || "ਰੋਜ਼ਾਨਾ ਖੁੱਲ੍ਹਾ · ਸਵੇਰੇ 10:00 – ਰਾਤ 8:30",
  };
}
