"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, MessageCircle, X } from "lucide-react";
import {
  TIME_SLOTS,
  getInitialBookingDateIST,
  getSalonConfig,
  getTodayIsoIST,
  isTimeSlotPastIST,
  isValidIsoDate,
  sanitizeDigits,
} from "@/lib/constants";
import { copy } from "@/lib/translations";
import type { Lang, ServiceItem } from "@/lib/types";

interface BookingDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  services: ServiceItem[];
  dbReady?: boolean;
  preselectedServiceId?: string;
}

interface ConfirmedBooking {
  refCode: string | null;
  serviceName: string;
  date: string;
  timeSlot: string;
  priceInr: number;
  clientName: string;
  clientPhone: string;
  note?: string;
}

export function BookingDrawer({
  open,
  onClose,
  lang,
  services,
  dbReady = true,
  preselectedServiceId,
}: BookingDrawerProps) {
  const t = copy[lang].booking;
  const salon = getSalonConfig();
  const minDate = getTodayIsoIST();

  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [stylistNote, setStylistNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  // Live slot availability counts & server IST past slots (zero PII)
  const [slotCounts, setSlotCounts] = useState<Record<string, number>>({});
  const [serverPastSlots, setServerPastSlots] = useState<string[] | null>(null);
  const [maxPerSlot, setMaxPerSlot] = useState(2);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Sync preselected service & initial valid IST date ONLY when drawer opens / props change
  // (Leaving `serviceId` out of deps stops the dropdown from snapping back after user picks a service.)
  useEffect(() => {
    if (!open) return;
    setError("");
    const today = getTodayIsoIST();
    setDate((curr) =>
      curr && isValidIsoDate(curr) && curr >= today ? curr : getInitialBookingDateIST()
    );
    if (preselectedServiceId && services.some((s) => s.id === preselectedServiceId)) {
      setServiceId(preselectedServiceId);
    } else {
      setServiceId((curr) =>
        services.some((s) => s.id === curr) ? curr : services[0]?.id ?? ""
      );
    }
  }, [open, preselectedServiceId, services]);

  // Lock background page scroll + handle Escape key while drawer is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Fetch live slot availability when open, date changes, or user starts a new booking
  useEffect(() => {
    if (!open || !date || confirmed || !dbReady) return;
    let cancelled = false;
    setLoadingSlots(true);
    setSlotCounts({});
    setServerPastSlots(null);

    fetch(`/api/availability?date=${encodeURIComponent(date)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setSlotCounts(data.counts || {});
        if (Array.isArray(data.pastSlots)) {
          setServerPastSlots(data.pastSlots);
        }
        if (typeof data.maxPerSlot === "number") setMaxPerSlot(data.maxPerSlot);
      })
      .catch(() => {
        // Non-blocking fallback to client IST check
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, date, confirmed, dbReady]);

  const isSlotPast = useCallback(
    (slot: string) =>
      serverPastSlots !== null
        ? serverPastSlots.includes(slot)
        : date
        ? isTimeSlotPastIST(date, slot)
        : false,
    [serverPastSlots, date]
  );

  const isSlotFull = useCallback(
    (slot: string) => (slotCounts[slot] ?? 0) >= maxPerSlot,
    [slotCounts, maxPerSlot]
  );

  const availableSlots = useMemo(
    () => (date ? TIME_SLOTS.filter((slot) => !isSlotPast(slot) && !isSlotFull(slot)) : []),
    [date, isSlotPast, isSlotFull]
  );

  // Auto-select the first open slot if current slot is empty, full, or already passed
  useEffect(() => {
    if (!open || confirmed || !date) return;
    setTimeSlot((curr) => {
      if (curr && availableSlots.includes(curr)) return curr;
      return availableSlots[0] ?? "";
    });
  }, [open, confirmed, date, availableSlots]);

  const selectedService = services.find((s) => s.id === serviceId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedName = clientName.trim();
    if (trimmedName.length < 2) {
      setError(t.errName);
      return;
    }

    const digits = sanitizeDigits(phone);
    if (digits.length < 10 || digits.length > 15) {
      setError(t.errPhone);
      return;
    }

    if (!serviceId) {
      setError(t.noServices);
      return;
    }

    if (!timeSlot || isSlotPast(timeSlot) || isSlotFull(timeSlot)) {
      setError(t.noSlotsAvailable);
      return;
    }

    if (!dbReady && selectedService) {
      setConfirmed({
        refCode: null,
        serviceName:
          lang === "pa" ? selectedService.namePa : selectedService.nameEn,
        date,
        timeSlot,
        priceInr: selectedService.priceInr,
        clientName: trimmedName,
        clientPhone: phone.trim(),
        note: stylistNote.trim() || undefined,
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: trimmedName,
          phone: phone.trim(),
          serviceId,
          date,
          timeSlot,
          stylistNote: stylistNote.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || t.errGeneric);
      }

      setConfirmed({
        refCode: data.booking.refCode,
        serviceName:
          lang === "pa" ? data.booking.service.namePa : data.booking.service.nameEn,
        date: data.booking.date,
        timeSlot: data.booking.timeSlot,
        priceInr: data.booking.priceInr,
        clientName: data.booking.clientName,
        clientPhone: phone.trim(),
        note: stylistNote.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmed(null);
    setClientName("");
    setPhone("");
    setStylistNote("");
    setError("");
    const today = getTodayIsoIST();
    setDate((curr) =>
      curr && isValidIsoDate(curr) && curr >= today ? curr : getInitialBookingDateIST()
    );
  };

  const handleClose = () => {
    if (confirmed) {
      resetForm();
    } else {
      setError("");
    }
    onClose();
  };

  const waText = confirmed
    ? encodeURIComponent(
        [
          confirmed.refCode
            ? `Hi ${salon.name}! Booking Ref: ${confirmed.refCode}`
            : `Hi ${salon.name}! Appointment Request`,
          `Name: ${confirmed.clientName}`,
          `Phone: ${confirmed.clientPhone}`,
          `Service: ${confirmed.serviceName}`,
          `Date: ${confirmed.date} at ${confirmed.timeSlot}`,
          `Price: ₹${confirmed.priceInr}`,
          confirmed.note ? `Note: ${confirmed.note}` : "",
        ]
          .filter(Boolean)
          .join("\n")
      )
    : "";

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="safe-pt safe-pb relative z-10 flex h-[100dvh] w-full max-w-md flex-col overflow-y-auto border-l border-[#DFB775]/30 bg-[#0B0B0C] px-5 pt-6 sm:px-8 sm:pt-8"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3
                id="booking-drawer-title"
                className="font-display text-xl font-bold text-[#DFB775] sm:text-2xl"
              >
                {t.title}
              </h3>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close booking drawer"
                className="cursor-pointer rounded-full border border-white/15 p-2 text-white/75 transition hover:border-[#DFB775] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {confirmed ? (
              <div className="my-auto flex flex-col items-center py-8 text-center">
                <CheckCircle2 className="h-14 w-14 text-[#DFB775]" />
                <h4 className="font-display mt-4 text-2xl font-bold text-white">
                  {confirmed.refCode ? t.successTitle : t.whatsappReadyTitle}
                </h4>
                {confirmed.refCode ? (
                  <>
                    <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/50">
                      {t.refLabel}
                    </p>
                    <p className="mt-1 rounded-xl border border-[#DFB775]/40 bg-[#151517] px-5 py-2 font-mono text-xl font-bold text-[#DFB775]">
                      {confirmed.refCode}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-white/65">
                    {t.whatsappReadyHint}
                  </p>
                )}
                <p className="mt-4 text-sm text-white/75">
                  {confirmed.serviceName} · ₹{confirmed.priceInr.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  {confirmed.date} · {confirmed.timeSlot}
                </p>

                <a
                  href={`https://wa.me/${salon.whatsappDigits}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#DFB775] py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0C] transition hover:bg-[#F3D59B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t.whatsapp}
                </a>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-3 w-full cursor-pointer rounded-full border border-white/20 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 hover:border-[#DFB775]"
                >
                  {t.bookAnother}
                </button>
              </div>
            ) : services.length === 0 ? (
              <div className="my-auto space-y-5 py-10 text-center">
                <p className="text-sm text-white/70">{t.noServices}</p>
                <a
                  href={`https://wa.me/${salon.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#DFB775] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t.whatsapp}
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4 sm:mt-6 sm:space-y-5" noValidate>
                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200"
                  >
                    {error}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="booking-name"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-white/65"
                  >
                    {t.name}
                  </label>
                  <input
                    id="booking-name"
                    required
                    autoComplete="name"
                    placeholder={t.namePlaceholder}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#151517] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#DFB775]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-white/65"
                  >
                    {t.phone}
                  </label>
                  <input
                    id="booking-phone"
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder={t.phonePlaceholder}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#151517] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#DFB775]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-service"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-white/65"
                  >
                    {t.service}
                  </label>
                  <select
                    id="booking-service"
                    required
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-3 text-sm text-white outline-none transition focus:border-[#DFB775]"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {lang === "pa" ? s.namePa : s.nameEn} — ₹{s.priceInr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label
                      htmlFor="booking-date"
                      className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-white/65"
                    >
                      {t.date}
                    </label>
                    <input
                      id="booking-date"
                      required
                      type="date"
                      min={minDate}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full min-w-0 rounded-xl border border-white/15 bg-[#151517] px-3 py-3 text-sm text-white outline-none transition focus:border-[#DFB775]"
                    />
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="booking-time"
                      className="mb-1.5 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-white/65"
                    >
                      <span>{t.time}</span>
                      {loadingSlots && (
                        <Loader2 className="h-3 w-3 animate-spin text-[#DFB775]" />
                      )}
                    </label>
                    <select
                      id="booking-time"
                      value={timeSlot}
                      disabled={availableSlots.length === 0}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full min-w-0 rounded-xl border border-white/15 bg-[#151517] px-3 py-3 text-sm text-white outline-none transition focus:border-[#DFB775] disabled:opacity-60"
                    >
                      {availableSlots.length === 0 && (
                        <option value="">{t.slotFull}</option>
                      )}
                      {TIME_SLOTS.map((slot) => {
                        const used = slotCounts[slot] ?? 0;
                        const remaining = Math.max(0, maxPerSlot - used);
                        const isPast = isSlotPast(slot);
                        const isFull = remaining === 0;
                        const label = isPast
                          ? ` (${t.slotPast})`
                          : isFull
                          ? ` (${t.slotFull})`
                          : used > 0
                          ? ` (${remaining} ${t.slotLeft})`
                          : "";
                        return (
                          <option key={slot} value={slot} disabled={isPast || isFull}>
                            {slot}
                            {label}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {!loadingSlots && date && availableSlots.length === 0 && (
                  <p className="rounded-xl border border-[#DFB775]/35 bg-[#DFB775]/10 px-3 py-2.5 text-xs text-[#F3D59B]">
                    {t.noSlotsAvailable}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="booking-note"
                    className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-white/65"
                  >
                    {t.note}
                  </label>
                  <textarea
                    id="booking-note"
                    rows={3}
                    maxLength={300}
                    placeholder={t.notePlaceholder}
                    value={stylistNote}
                    onChange={(e) => setStylistNote(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#151517] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#DFB775]"
                  />
                </div>

                {selectedService && (
                  <div className="flex items-center justify-between rounded-xl border border-[#DFB775]/25 bg-[#151517]/80 px-4 py-3 text-xs">
                    <span className="text-white/65">{t.estimated}</span>
                    <span className="font-display text-lg font-bold text-[#DFB775]">
                      ₹{selectedService.priceInr.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                <button
                  disabled={submitting || !timeSlot || availableSlots.length === 0}
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#DFB775] py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0C] transition hover:bg-[#F3D59B] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {submitting ? t.submitting : dbReady ? t.submit : t.submitWhatsapp}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
