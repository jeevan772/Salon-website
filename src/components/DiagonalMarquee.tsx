"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const MARQUEE_TEXT =
  "PRECISION CUTS ✦ BALAYAGE COUTURE ✦ ROYAL FADE ✦ BRIDAL STUDIO ✦ 24K GOLD FACIAL ✦ KERATIN SMOOTH ✦ ";

export function DiagonalMarquee() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const xTop = useTransform(scrollYProgress, [0, 1], ["-14%", "0%"]);
  const xBottom = useTransform(scrollYProgress, [0, 1], ["-22%", "0%"]);

  return (
    <section
      ref={ref}
      className="relative my-6 w-full overflow-x-clip py-12 sm:my-10 sm:py-16"
      aria-label="Featured salon specialties"
    >
      <p className="sr-only">
        Precision cuts, balayage couture, royal fade, bridal studio, 24K gold facial, keratin smooth.
      </p>

      {/* Oversized width prevents triangular gaps on tilted corners at 320px–4K */}
      <div
        className="-mx-12 w-[calc(100%+6rem)] rotate-[-2.2deg] border-y border-[#DFB775]/40 bg-[#DFB775] py-3 shadow-2xl sm:py-3.5"
        aria-hidden="true"
      >
        <motion.div
          style={{ x: xTop }}
          className="font-display whitespace-nowrap text-xs font-bold tracking-[0.24em] text-[#0B0B0C] will-change-transform sm:text-sm md:text-base"
        >
          {MARQUEE_TEXT.repeat(6)}
        </motion.div>
      </div>

      <div
        className="-mx-12 -mt-3 w-[calc(100%+6rem)] rotate-[1.8deg] border-y border-[#DFB775]/50 bg-[#151517] py-3 sm:-mt-4 sm:py-3.5"
        aria-hidden="true"
      >
        <motion.div
          style={{ x: xBottom }}
          className="font-display whitespace-nowrap text-xs font-semibold tracking-[0.26em] text-[#DFB775] will-change-transform sm:text-sm md:text-base"
        >
          {MARQUEE_TEXT.repeat(6)}
        </motion.div>
      </div>
    </section>
  );
}
