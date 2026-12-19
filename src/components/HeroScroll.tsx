"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { LooksLogo } from "./LooksLogo";
import { copy } from "@/lib/translations";
import type { Lang } from "@/lib/types";

interface HeroScrollProps {
  lang: Lang;
  announcement?: string;
  onBookClick: () => void;
}

const MOTES = [
  { x: "12%", y: "22%", size: 4, depth: -160 },
  { x: "84%", y: "24%", size: 5, depth: -220 },
  { x: "20%", y: "74%", size: 3, depth: -130 },
  { x: "80%", y: "70%", size: 4, depth: -190 },
  { x: "52%", y: "16%", size: 3, depth: -110 },
  { x: "90%", y: "52%", size: 3, depth: -150 },
];

export function HeroScroll({ lang, announcement, onBookClick }: HeroScrollProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end start"],
  });

  const logoScale = useTransform(scrollYProgress, [0, 0.55, 1], [1, 1.15, 0.72]);
  const logoOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 1, 0.12]);
  const leftTextX = useTransform(scrollYProgress, [0, 0.8], ["0vw", "-30vw"]);
  const rightTextX = useTransform(scrollYProgress, [0, 0.8], ["0vw", "30vw"]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.68], [1, 0]);
  const glowScale = useTransform(scrollYProgress, [0, 0.7], [1, 1.75]);
  const t = copy[lang].hero;

  return (
    <section
      ref={wrapperRef}
      className="relative h-[185vh] w-full sm:h-[215vh]"
    >
      <div className="sticky top-0 flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 pb-8 pt-20">
        {/* Ambient Radial Gold Aura */}
        <motion.div
          style={{ scale: glowScale }}
          className="pointer-events-none absolute h-[min(80vw,460px)] w-[min(80vw,460px)] rounded-full bg-[#DFB775]/15 blur-[110px]"
          aria-hidden="true"
        />

        {/* Depth Parallax Gold Dust Motes */}
        {MOTES.map((m, idx) => (
          <Mote
            key={idx}
            x={m.x}
            y={m.y}
            size={m.size}
            depth={m.depth}
            progress={scrollYProgress}
          />
        ))}

        {announcement && (
          <motion.div
            style={{ opacity: headlineOpacity }}
            className="mb-4 max-w-[92vw] rounded-full border border-[#F6DCA7]/45 bg-[#DFB775]/14 px-4 py-1.5 text-center text-[11px] font-semibold tracking-[0.04em] text-[#F6DCA7] shadow-[0_0_24px_rgba(223,183,117,0.2)] backdrop-blur-md sm:mb-5 sm:text-xs"
          >
            {announcement}
          </motion.div>
        )}

        <motion.p
          style={{ opacity: headlineOpacity }}
          className="mb-5 text-center text-[10px] font-semibold tracking-[0.28em] text-[#DFB775] sm:mb-8 sm:text-[11px] sm:tracking-[0.36em]"
        >
          {t.eyebrow}
        </motion.p>

        {/* Kinetic Flanking Headline + Counter-Rotating Center Logo */}
        <div className="relative flex w-full max-w-6xl items-center justify-center gap-4 sm:gap-8">
          <motion.h1
            style={{ x: leftTextX, opacity: headlineOpacity }}
            className="font-display pointer-events-none hidden text-4xl font-bold tracking-[0.16em] text-white/90 md:block lg:text-6xl"
          >
            {t.left}
          </motion.h1>

          <motion.div
            style={{ scale: logoScale, opacity: logoOpacity }}
            className="relative z-10 drop-shadow-[0_0_48px_rgba(223,183,117,0.28)] will-change-transform"
          >
            <LooksLogo
              scrollProgress={scrollYProgress}
              className="h-[min(58vw,280px)] w-[min(58vw,280px)] sm:h-[290px] sm:w-[290px] lg:h-[315px] lg:w-[315px]"
            />
          </motion.div>

          <motion.h1
            style={{ x: rightTextX, opacity: headlineOpacity }}
            className="font-display pointer-events-none hidden text-4xl font-bold tracking-[0.16em] gold-gradient-text md:block lg:text-6xl"
          >
            {t.right}
          </motion.h1>
        </div>

        {/* Mobile Split Text */}
        <motion.div
          style={{ opacity: headlineOpacity }}
          className="font-display mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xl font-bold tracking-[0.12em] sm:text-2xl md:hidden"
        >
          <span className="text-white">{t.left}</span>
          <span className="gold-gradient-text">{t.right}</span>
        </motion.div>

        <motion.div
          style={{ opacity: headlineOpacity }}
          className="mt-7 flex flex-col items-center gap-4 sm:mt-10 sm:gap-5"
        >
          <button
            type="button"
            onClick={onBookClick}
            className="gold-btn cursor-pointer rounded-full border border-[#F6DCA7]/70 px-7 py-3 text-[11px] font-bold uppercase tracking-[0.22em] transition active:scale-[0.97] sm:px-9 sm:text-xs"
          >
            {t.cta}
          </button>

          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-white/55 sm:text-[11px]">
            <span>{t.scrollHint}</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#DFB775]" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Mote({
  x,
  y,
  size,
  depth,
  progress,
}: {
  x: string;
  y: string;
  size: number;
  depth: number;
  progress: MotionValue<number>;
}) {
  const translateY = useTransform(progress, [0, 1], [0, depth]);
  return (
    <motion.span
      style={{ left: x, top: y, width: size, height: size, y: translateY }}
      className="pointer-events-none absolute rounded-full bg-[#DFB775]/65 shadow-[0_0_10px_#DFB775]"
      aria-hidden="true"
    />
  );
}
