"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MoveHorizontal } from "lucide-react";
import { copy } from "@/lib/translations";
import type { Lang } from "@/lib/types";

interface CraftShowcaseProps {
  lang: Lang;
  beforeImageUrl?: string;
  afterImageUrl?: string;
}

export function CraftShowcase({
  lang,
  beforeImageUrl,
  afterImageUrl,
}: CraftShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [split, setSplit] = useState(50);
  const [beforeFailed, setBeforeFailed] = useState(false);
  const [afterFailed, setAfterFailed] = useState(false);
  const t = copy[lang].craft;

  const showBeforeImg = Boolean(beforeImageUrl && !beforeFailed);
  const showAfterImg = Boolean(afterImageUrl && !afterFailed);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 90%", "center 60%"],
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["circle(26% at 50% 50%)", "circle(115% at 50% 50%)"]
  );

  const updateFromClientX = (clientX: number) => {
    const rect = sliderRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  };

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    updateFromClientX(e.clientX);
    if (e.pointerType !== "touch") {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handleStopDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKnobPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSplit((s) => Math.max(4, s - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSplit((s) => Math.min(96, s + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSplit(4);
    } else if (e.key === "End") {
      e.preventDefault();
      setSplit(96);
    }
  };

  return (
    <section
      id="craft"
      ref={containerRef}
      className="mx-auto max-w-5xl px-5 py-16 text-center sm:px-6 sm:py-24"
    >
      <p className="text-[10px] font-semibold tracking-[0.3em] text-[#DFB775] sm:text-[11px] sm:tracking-[0.34em]">
        {t.eyebrow}
      </p>
      <h2 className="font-display mt-2 text-2xl font-bold tracking-wide gold-gradient-text sm:text-5xl">
        {t.title}
      </h2>
      <p className="mt-2 text-xs text-white/60 sm:text-sm">{t.hint}</p>

      <motion.div
        style={{ clipPath }}
        ref={sliderRef}
        onPointerDown={handleCardPointerDown}
        onPointerMove={handleCardPointerMove}
        onPointerUp={handleStopDrag}
        onPointerCancel={handleStopDrag}
        className="relative mx-auto mt-8 h-[280px] w-full max-w-3xl cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-3xl border border-[#DFB775]/40 sm:mt-10 sm:h-[400px] lg:h-[430px]"
      >
        {/* AFTER Layer */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_55%_45%,#6e4d1b_0%,#2b1f0f_48%,#0a090b_100%)]">
          {showAfterImg ? (
            <img
              key={afterImageUrl}
              src={afterImageUrl}
              alt={t.after}
              referrerPolicy="no-referrer"
              onError={() => setAfterFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
          ) : (
            <>
              <div className="h-36 w-36 rounded-full bg-[radial-gradient(circle,#faecc8_0%,#DFB775_32%,transparent_72%)] opacity-90 blur-sm sm:h-48 sm:w-48" />
              <span className="font-display mt-4 text-base tracking-[0.2em] text-[#F3D59B] sm:text-xl">
                LUMINOUS FINISH
              </span>
            </>
          )}
          <div
            className="pointer-events-none absolute inset-3 rounded-[1.15rem] border border-[#F6DCA7]/22"
            aria-hidden="true"
          />
          <span className="absolute right-3 top-3 rounded-full border border-[#DFB775]/60 bg-[#0B0B0C]/80 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#DFB775] backdrop-blur-sm sm:right-5 sm:top-5">
            {t.after}
          </span>
        </div>

        {/* BEFORE Layer */}
        <div
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#2a2a2e] via-[#171719] to-[#0a0a0b]"
        >
          {showBeforeImg ? (
            <img
              key={beforeImageUrl}
              src={beforeImageUrl}
              alt={t.before}
              referrerPolicy="no-referrer"
              onError={() => setBeforeFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
          ) : (
            <>
              <div className="h-32 w-32 rounded-full bg-[radial-gradient(circle,#8e8e93_0%,#3a3a3c_42%,transparent_72%)] opacity-65 blur-md sm:h-44 sm:w-44" />
              <span className="font-display mt-4 text-base tracking-[0.2em] text-white/55 sm:text-xl">
                RAW BASE
              </span>
            </>
          )}
          <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-[#0B0B0C]/80 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-white/75 backdrop-blur-sm sm:left-5 sm:top-5">
            {t.before}
          </span>
        </div>

        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after comparison handle"
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(split)}
          onKeyDown={handleKeyDown}
          onPointerDown={handleKnobPointerDown}
          onPointerMove={handleCardPointerMove}
          onPointerUp={handleStopDrag}
          onPointerCancel={handleStopDrag}
          style={{ left: `${split}%` }}
          className="absolute inset-y-0 flex w-14 -translate-x-1/2 touch-none items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-[#F3D59B]"
        >
          <div className="pointer-events-none h-full w-[2px] bg-[#DFB775] shadow-[0_0_12px_rgba(223,183,117,0.8)]" />
          <div className="pointer-events-none absolute flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#DFB775] text-[#0B0B0C] shadow-[0_0_24px_rgba(223,183,117,0.65)]">
            <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
