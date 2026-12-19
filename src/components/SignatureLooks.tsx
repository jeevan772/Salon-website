"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles } from "lucide-react";
import { copy } from "@/lib/translations";
import type { Lang } from "@/lib/types";

const LOOK_CARDS = [
  {
    num: "01",
    titleEn: "Signature Blowout",
    titlePa: "ਸਿਗਨੇਚਰ ਬਲੋ-ਆਊਟ",
    tag: "HAIR COUTURE",
    image: "/images/hair-blowout.jpg",
    gradient: "from-[#3a2c17] via-[#1c1610] to-[#0b0b0c]",
  },
  {
    num: "02",
    titleEn: "Royal Beard & Fade",
    titlePa: "ਰਾਇਲ ਬੀਅਰਡ ਤੇ ਫੇਡ",
    tag: "GROOMING",
    image: "/images/royal-grooming.jpg",
    gradient: "from-[#27272c] via-[#141416] to-[#080809]",
  },
  {
    num: "03",
    titleEn: "Luxury Nail Art",
    titlePa: "ਲਗਜ਼ਰੀ ਨੇਲ ਆਰਟ",
    tag: "NAIL STUDIO",
    image: "/images/luxury-nails.jpg",
    gradient: "from-[#433018] via-[#211910] to-[#0b0b0c]",
  },
  {
    num: "04",
    titleEn: "The Looks Studio",
    titlePa: "ਦ ਲੁੱਕਸ ਸਟੂਡੀਓ",
    tag: "JALALABAD (W)",
    image: "/images/salon-interior.jpg",
    gradient: "from-[#2e261b] via-[#161411] to-[#0b0b0c]",
  },
  {
    num: "05",
    titleEn: "24K Gold Facial",
    titlePa: "24K ਗੋਲਡ ਫੇਸ਼ੀਅਲ",
    tag: "SKIN RITUAL",
    image: undefined,
    gradient: "from-[#4c391a] via-[#1e170e] to-[#0b0b0c]",
  },
];

export function SignatureLooks({ lang }: { lang: Lang }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxShift, setMaxShift] = useState(0);

  // Measure actual scrollable overflow across 320px phones to 4K monitors
  useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const track = trackRef.current;
      if (!vp || !track) return;
      const overflow = Math.max(0, track.scrollWidth - vp.clientWidth);
      setMaxShift(overflow);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Scroll moves cards RIGHT while revealing 01 -> 05 in order
  const x = useTransform(scrollYProgress, [0, 1], [0, maxShift]);
  const barScaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);
  const t = copy[lang].gallery;

  return (
    <section
      id="looks"
      ref={sectionRef}
      className="relative h-[225vh] w-full sm:h-[260vh]"
    >
      <div
        ref={viewportRef}
        className="sticky top-0 flex h-[100dvh] flex-col justify-center overflow-hidden pb-6 pt-20"
      >
        <div className="mx-auto mb-6 w-full max-w-6xl px-5 sm:mb-9 sm:px-6">
          <p className="text-[10px] font-semibold tracking-[0.3em] text-[#DFB775] sm:text-[11px] sm:tracking-[0.34em]">
            {t.eyebrow}
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-wide text-white sm:mt-2 sm:text-5xl">
            {t.title}
          </h2>
          <p className="mt-1.5 max-w-xl text-xs text-white/60 sm:mt-2 sm:text-sm">
            {t.subtitle}
          </p>

          <div className="mt-4 h-[2px] w-40 overflow-hidden rounded-full bg-white/10 sm:w-56">
            <motion.div
              style={{ scaleX: barScaleX }}
              className="h-full origin-left bg-gradient-to-r from-[#B88F4F] via-[#F3D59B] to-[#DFB775]"
            />
          </div>
        </div>

        {/* Pixel-Exact Horizontal Scroll Track */}
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex w-max flex-row-reverse gap-5 self-end px-5 will-change-transform sm:gap-8 sm:px-10 lg:px-16"
        >
          {LOOK_CARDS.map((card) => (
            <article
              key={card.num}
              className={`group relative flex h-[clamp(270px,52dvh,430px)] w-[min(78vw,340px)] shrink-0 flex-col justify-between overflow-hidden rounded-3xl border border-[#DFB775]/30 bg-gradient-to-br ${card.gradient} p-6 shadow-xl sm:p-7`}
            >
              {card.image && (
                <>
                  <img
                    src={card.image}
                    alt={lang === "pa" ? card.titlePa : card.titleEn}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/92 via-[#0B0B0C]/35 to-[#0B0B0C]/55"
                    aria-hidden="true"
                  />
                </>
              )}

              <div className="relative z-10 flex items-center justify-between">
                <span className="font-display text-2xl font-bold text-[#F3D59B]/90 drop-shadow sm:text-3xl">
                  {card.num}
                </span>
                <Sparkles className="h-5 w-5 text-[#DFB775]" aria-hidden="true" />
              </div>

              {!card.image && (
                <div className="relative z-10 my-auto flex items-center justify-center">
                  <div className="h-28 w-28 rounded-full border border-[#DFB775]/35 bg-[radial-gradient(circle,#DFB77538_0%,transparent_72%)] transition duration-500 group-hover:scale-110 sm:h-36 sm:w-36" />
                </div>
              )}

              <div className="relative z-10">
                <p className="text-[10px] font-semibold tracking-[0.26em] text-[#DFB775]">
                  {card.tag}
                </p>
                <h3 className="font-display mt-1.5 text-xl font-bold text-white drop-shadow sm:text-2xl">
                  {lang === "pa" ? card.titlePa : card.titleEn}
                </h3>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
