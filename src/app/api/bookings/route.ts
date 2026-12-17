import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  TIME_SLOTS,
  getMaxChairsPerSlot,
  getTodayIsoIST,
  sanitizeDigits,
} from "@/lib/constants";

const createBookingSchema = z.object({
  clientName: z.string().trim().min(2, "Please enter at least 2 characters for your name.").max(80),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => {
        const digits = sanitizeDigits(val);
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: "Please enter a valid 10–15 digit phone number." }
    ),
  serviceId: z.string().min(1, "Please select a service."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format.")
    .refine((val) => val >= getTodayIsoIST(), {
      message: "Please choose today or a future date.",
    }),
  timeSlot: z.enum(TIME_SLOTS as unknown as [string, ...string[]], {
    errorMap: () => ({ message: "Please pick a valid salon time slot." }),
  }),
  stylistNote: z.string().trim().max(300).optional(),
});

function generateRefCode(): string {
  return `TL-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid booking details.";
      return NextResponse.json(
        { error: firstIssue, details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: parsed.data.serviceId },
    });

    if (!service || !service.active) {
      return NextResponse.json(
        { error: "Selected service is no longer available." },
        { status: 404 }
      );
    }

    const normalizedPhone = sanitizeDigits(parsed.data.phone);
    const maxPerSlot = getMaxChairsPerSlot();

    // Retry briefly if a random refCode collides (P2002)
    let booking = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        booking = await prisma.$transaction(async (tx) => {
          const existingCount = await tx.booking.count({
            where: {
              date: parsed.data.date,
              timeSlot: parsed.data.timeSlot,
              status: { not: "CANCELLED" },
            },
          });

          if (existingCount >= maxPerSlot) {
            throw new Error("SLOT_FULL");
          }

          // Normalize phone before duplicate check so "+91 98765 43210" matches "+919876543210"
          const cleanPhone = parsed.data.phone.startsWith("+")
            ? `+${normalizedPhone}`
            : normalizedPhone;

          const duplicate = await tx.booking.findFirst({
            where: {
              OR: [{ phone: cleanPhone }, { phone: normalizedPhone }],
              serviceId: service.id,
              date: parsed.data.date,
              timeSlot: parsed.data.timeSlot,
              status: { in: ["PENDING", "CONFIRMED"] },
            },
          });

          if (duplicate) {
            throw new Error("DUPLICATE_BOOKING");
          }

          return tx.booking.create({
            data: {
              refCode: generateRefCode(),
              clientName: parsed.data.clientName,
              phone: cleanPhone,
              date: parsed.data.date,
              timeSlot: parsed.data.timeSlot,
              stylistNote: parsed.data.stylistNote || null,
              serviceId: service.id,
              priceInr: service.priceInr,
              status: "PENDING",
            },
            include: {
              service: {
                select: {
                  id: true,
                  nameEn: true,
                  namePa: true,
                  category: true,
                },
              },
            },
          });
        });
        break;
      } catch (err) {
        if (err instanceof Error && err.message === "SLOT_FULL") {
          return NextResponse.json(
            { error: "This time slot is fully booked. Please select another slot." },
            { status: 409 }
          );
        }
        if (err instanceof Error && err.message === "DUPLICATE_BOOKING") {
          return NextResponse.json(
            { error: "You already have an active booking for this exact service and time." },
            { status: 409 }
          );
        }
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2002" &&
          attempt < 2
        ) {
          continue;
        }
        throw err;
      }
    }

    if (!booking) {
      return NextResponse.json({ error: "Could not reserve booking ref." }, { status: 500 });
    }

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bookings failed:", error);
    return NextResponse.json(
      { error: "Could not save booking. Please try again." },
      { status: 500 }
    );
  }
}
