import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Database booking is currently disabled. Please confirm your appointment on WhatsApp.",
    },
    { status: 503 }
  );
}


/* ============================================================================
 * ORIGINAL DATABASE ROUTE (Preserved as line comments for future use)
 * ============================================================================ */
// import crypto from "crypto";
// import { NextResponse } from "next/server";
// import { z } from "zod";
// import { Prisma } from "@prisma/client";
// import { getClientIp } from "@/lib/auth";
// import { prisma } from "@/lib/prisma";
// import {
//   TIME_SLOTS,
//   getMaxChairsPerSlot,
//   getTodayIsoIST,
//   isTimeSlotPastIST,
//   isValidIsoDate,
//   normalizePhoneForCompare,
//   sanitizeDigits,
// } from "@/lib/constants";
//
// // Best-effort in-memory limiter (single-instance / warm serverless container).
// // For multi-region strict limits, swap with Redis / Upstash.
// const bookingAttempts = new Map<string, { count: number; resetAt: number }>();
// const MAX_BOOKING_ATTEMPTS = 15;
// const BOOKING_WINDOW_MS = 15 * 60 * 1000;
//
// function checkBookingRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
//   const now = Date.now();
//   const entry = bookingAttempts.get(ip);
//   if (!entry || now > entry.resetAt) {
//     bookingAttempts.set(ip, { count: 1, resetAt: now + BOOKING_WINDOW_MS });
//     return { allowed: true, retryAfterSec: 0 };
//   }
//   if (entry.count >= MAX_BOOKING_ATTEMPTS) {
//     return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
//   }
//   entry.count += 1;
//   return { allowed: true, retryAfterSec: 0 };
// }
//
// const createBookingSchema = z.object({
//   clientName: z
//     .string()
//     .trim()
//     .min(2, "Please enter at least 2 characters for your name.")
//     .max(80),
//   phone: z
//     .string()
//     .trim()
//     .refine(
//       (val) => {
//         const digits = sanitizeDigits(val);
//         return digits.length >= 10 && digits.length <= 15;
//       },
//       { message: "Please enter a valid 10–15 digit phone number." }
//     ),
//   serviceId: z.string().min(1, "Please select a service."),
//   date: z
//     .string()
//     .refine(isValidIsoDate, "Invalid date format.")
//     .refine((val) => val >= getTodayIsoIST(), {
//       message: "Please choose today or a future date.",
//     }),
//   timeSlot: z.enum(TIME_SLOTS as unknown as [string, ...string[]], {
//     errorMap: () => ({ message: "Please pick a valid salon time slot." }),
//   }),
//   stylistNote: z.string().trim().max(300).optional(),
// });
//
// function generateRefCode(): string {
//   return `TL-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
// }
//
// export async function POST(req: Request) {
//   const ip = getClientIp(req);
//   const limit = checkBookingRateLimit(ip);
//   if (!limit.allowed) {
//     return NextResponse.json(
//       { error: `Too many booking requests. Please try again in ${limit.retryAfterSec}s.` },
//       { status: 429 }
//     );
//   }
//
//   try {
//     const body = await req.json().catch(() => null);
//     if (!body) {
//       return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
//     }
//
//     const parsed = createBookingSchema.safeParse(body);
//     if (!parsed.success) {
//       const firstIssue = parsed.error.issues[0]?.message || "Invalid booking details.";
//       return NextResponse.json(
//         { error: firstIssue, details: parsed.error.flatten() },
//         { status: 400 }
//       );
//     }
//
//     if (isTimeSlotPastIST(parsed.data.date, parsed.data.timeSlot)) {
//       return NextResponse.json(
//         {
//           error:
//             "This time slot has already passed for today. Please choose an upcoming slot or another date.",
//         },
//         { status: 400 }
//       );
//     }
//
//     const service = await prisma.service.findUnique({
//       where: { id: parsed.data.serviceId },
//     });
//
//     if (!service || !service.active) {
//       return NextResponse.json(
//         { error: "Selected service is no longer available." },
//         { status: 404 }
//       );
//     }
//
//     const normalizedPhone = sanitizeDigits(parsed.data.phone);
//     const cleanPhone = parsed.data.phone.startsWith("+")
//       ? `+${normalizedPhone}`
//       : normalizedPhone;
//     const targetPhoneKey = normalizePhoneForCompare(parsed.data.phone);
//     const maxPerSlot = getMaxChairsPerSlot();
//
//     // Retry briefly on refCode collisions (P2002) or PostgreSQL write conflicts (P2034)
//     let booking = null;
//     for (let attempt = 0; attempt < 4; attempt++) {
//       try {
//         booking = await prisma.$transaction(
//           async (tx) => {
//             const activeBookings = await tx.booking.findMany({
//               where: {
//                 date: parsed.data.date,
//                 timeSlot: parsed.data.timeSlot,
//                 status: { not: "CANCELLED" },
//               },
//               select: {
//                 phone: true,
//                 serviceId: true,
//                 status: true,
//               },
//             });
//
//             if (activeBookings.length >= maxPerSlot) {
//               throw new Error("SLOT_FULL");
//             }
//
//             const duplicate = activeBookings.some(
//               (b) =>
//                 b.serviceId === service.id &&
//                 (b.status === "PENDING" || b.status === "CONFIRMED") &&
//                 normalizePhoneForCompare(b.phone) === targetPhoneKey
//             );
//
//             if (duplicate) {
//               throw new Error("DUPLICATE_BOOKING");
//             }
//
//             return tx.booking.create({
//               data: {
//                 refCode: generateRefCode(),
//                 clientName: parsed.data.clientName,
//                 phone: cleanPhone,
//                 date: parsed.data.date,
//                 timeSlot: parsed.data.timeSlot,
//                 stylistNote: parsed.data.stylistNote || null,
//                 serviceId: service.id,
//                 priceInr: service.priceInr,
//                 status: "PENDING",
//               },
//               include: {
//                 service: {
//                   select: {
//                     id: true,
//                     nameEn: true,
//                     namePa: true,
//                     category: true,
//                   },
//                 },
//               },
//             });
//           },
//           { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
//         );
//         break;
//       } catch (err) {
//         if (err instanceof Error && err.message === "SLOT_FULL") {
//           return NextResponse.json(
//             { error: "This time slot is fully booked. Please select another slot." },
//             { status: 409 }
//           );
//         }
//         if (err instanceof Error && err.message === "DUPLICATE_BOOKING") {
//           return NextResponse.json(
//             { error: "You already have an active booking for this exact service and time." },
//             { status: 409 }
//           );
//         }
//         if (
//           err instanceof Prisma.PrismaClientKnownRequestError &&
//           (err.code === "P2002" || err.code === "P2034")
//         ) {
//           if (attempt < 3) continue;
//           if (err.code === "P2034") {
//             return NextResponse.json(
//               { error: "Slot availability just changed. Please submit again." },
//               { status: 409 }
//             );
//           }
//         }
//         throw err;
//       }
//     }
//
//     if (!booking) {
//       return NextResponse.json({ error: "Could not reserve booking ref." }, { status: 500 });
//     }
//
//     return NextResponse.json({ booking }, { status: 201 });
//   } catch (error) {
//     console.error("POST /api/bookings failed:", error);
//     return NextResponse.json(
//       { error: "Could not save booking. Please try again." },
//       { status: 500 }
//     );
//   }
// }
