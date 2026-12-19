import type { BookingStatus, ServiceCategory } from "./types";

export const SERVICE_CATEGORIES: readonly ServiceCategory[] = [
  "HAIR",
  "GROOMING",
  "SKIN",
  "BRIDAL",
  "NAILS",
  "ACADEMY",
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
 * Verifies that a YYYY-MM-DD string represents a real calendar date.
 */
export function isValidIsoDate(dateIso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return false;
  const [y, m, d] = dateIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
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

/**
 * Returns current time in minutes since midnight in Asia/Kolkata (IST).
 */
export function getCurrentMinutesIST(): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date());
    const rawHour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
    const rawMinute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
    return (rawHour % 24) * 60 + rawMinute;
  } catch {
    const now = new Date();
    const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
    return (utcMinutes + 330) % 1440;
  }
}

/**
 * Parses a slot label like "10:30 AM" or "07:00 PM" into minutes since midnight.
 */
export function parseTimeSlotMinutes(slot: string): number | null {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(slot.trim());
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();
  if (hour < 1 || hour > 12 || minute < 0 || minute > 59) return null;
  if (period === "AM" && hour === 12) hour = 0;
  else if (period === "PM" && hour !== 12) hour += 12;
  return hour * 60 + minute;
}

/**
 * Returns true if the given date/slot has already passed in IST.
 */
export function isTimeSlotPastIST(
  dateIso: string,
  slot: string,
  bufferMinutes = 0
): boolean {
  const today = getTodayIsoIST();
  if (dateIso < today) return true;
  if (dateIso > today) return false;
  const slotMinutes = parseTimeSlotMinutes(slot);
  if (slotMinutes === null) return false;
  return slotMinutes <= getCurrentMinutesIST() + bufferMinutes;
}

export function addDaysIsoIST(dateIso: string, days: number): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Picks today (IST) if at least one slot is still upcoming; otherwise tomorrow.
 */
export function getInitialBookingDateIST(bufferMinutes = 0): string {
  const today = getTodayIsoIST();
  const hasUpcoming = TIME_SLOTS.some(
    (slot) => !isTimeSlotPastIST(today, slot, bufferMinutes)
  );
  return hasUpcoming ? today : addDaysIsoIST(today, 1);
}

export function sanitizeDigits(input: string): string {
  return input.replace(/\D/g, "");
}

/**
 * Canonical phone key for duplicate checks so "+91 98765 43210",
 * "919876543210", "09876543210", and "9876543210" compare equal.
 */
export function normalizePhoneForCompare(input: string): string {
  const digits = sanitizeDigits(input);
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

/**
 * Formats an Indian or international phone string for wa.me links.
 */
export function normalizeWhatsAppDigits(input: string): string {
  const digits = sanitizeDigits(input);
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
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
  const waRaw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919613122420";
  const addressEn =
    process.env.NEXT_PUBLIC_SALON_ADDRESS_EN ||
    "Devi Dwara Temple, Near D.A.V School, Jalalabad (W), Punjab, India";
  const addressPa =
    process.env.NEXT_PUBLIC_SALON_ADDRESS_PA ||
    "ਦੇਵੀ ਦਵਾਰਾ ਮੰਦਰ, ਡੀ.ਏ.ਵੀ. ਸਕੂਲ ਨੇੜੇ, ਜਲਾਲਾਬਾਦ (ਪੱਛਮ), ਪੰਜਾਬ";
  const mapsUrl =
    process.env.NEXT_PUBLIC_SALON_MAPS_URL ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressEn)}`;

  return {
    name: process.env.NEXT_PUBLIC_SALON_NAME || "SANDEEP KAMBOJ",
    whatsappDigits: normalizeWhatsAppDigits(waRaw) || "919613122420",
    phoneDisplay: process.env.NEXT_PUBLIC_SALON_PHONE || "+91 96131-22420",
    addressEn,
    addressPa,
    mapsUrl,
    hoursEn:
      process.env.NEXT_PUBLIC_SALON_HOURS_EN || "Open Daily · 10:00 AM – 8:30 PM",
    hoursPa:
      process.env.NEXT_PUBLIC_SALON_HOURS_PA || "ਰੋਜ਼ਾਨਾ ਖੁੱਲ੍ਹਾ · ਸਵੇਰੇ 10:00 – ਰਾਤ 8:30",
  };
}

export const AUDIENCE_SEGMENTS = ["UNISEX", "MEN", "WOMEN"] as const;
