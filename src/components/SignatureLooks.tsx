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
    pos: "object-[50%_18%]",
    gradient: "from-[#3a2c17] via-[#1c1610] to-[#0b0b0c]",
  },
  {
    num: "02",
    titleEn: "Royal Beard & Fade",
    titlePa: "ਰਾਇਲ ਬੀਅਰਡ ਤੇ ਫੇਡ",
    tag: "GROOMING",
    image: "/images/royal-grooming.jpg",
    pos: "object-[50%_20%]",
    gradient: "from-[#27272c] via-[#141416] to-[#080809]",
  },
  {
    num: "03",
    titleEn: "Luxury Nail Art",
    titlePa: "ਲਗਜ਼ਰੀ ਨੇਲ ਆਰਟ",
    tag: "NAIL STUDIO",
    image: "/images/luxury-nails.jpg",
    pos: "object-center",
    gradient: "from-[#433018] via-[#211910] to-[#0b0b0c]",
  },
  {
    num: "04",
    titleEn: "The Looks Studio",
    titlePa: "ਦ ਲੁੱਕਸ ਸਟੂਡੀਓ",
    tag: "JALALABAD (W)",
    image: "/images/salon-interior.jpg",
    pos: "object-center",
    gradient: "from-[#2e261b] via-[#161411] to-[#0b0b0c]",
  },
  {
    num: "05",
    titleEn: "24K Gold Facial",
    titlePa: "24K ਗੋਲਡ ਫੇਸ਼ੀਅਲ",
    tag: "SKIN RITUAL",
    image: "/images/gold-facial.jpg",
    pos: "object-[50%_22%]",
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
          <p className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-[#DFB775] sm:text-[11px] sm:tracking-[0.34em]">
            <span className="h-[1px] w-6 bg-[#DFB775]/70" aria-hidden="true" />
            {t.eyebrow}
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-wide gold-gradient-text sm:text-5xl">
            {t.title}
          </h2>
          <p className="mt-1.5 max-w-xl text-xs text-white/65 sm:mt-2 sm:text-sm">
            {t.subtitle}
          </p>

          <div className="mt-4 h-[2px] w-44 overflow-hidden rounded-full bg-white/10 sm:w-60">
            <motion.div
              style={{ scaleX: barScaleX }}
              className="h-full origin-left bg-gradient-to-r from-[#B88F4F] via-[#F6DCA7] to-[#DFB775] shadow-[0_0_12px_rgba(223,183,117,0.6)]"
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
              className={`group relative flex h-[clamp(290px,54dvh,450px)] w-[min(78vw,345px)] shrink-0 flex-col justify-between overflow-hidden rounded-3xl border border-[#DFB775]/35 bg-gradient-to-br ${card.gradient} p-6 shadow-[0_26px_64px_-18px_rgba(0,0,0,0.85)] transition duration-500 hover:border-[#F6DCA7]/65 sm:p-7`}
            >
              {card.image && (
                <>
                  <img
                    src={card.image}
                    alt={lang === "pa" ? card.titlePa : card.titleEn}
                    loading="eager"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover ${card.pos} transition duration-700 group-hover:scale-105`}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#09090a]/92 via-[#09090a]/22 to-[#09090a]/48"
                    aria-hidden="true"
                  />
                </>
              )}

              {/* Delicate inner editorial gold frame */}
              <div
                className="pointer-events-none absolute inset-2.5 z-10 rounded-[1.15rem] border border-[#F6DCA7]/18"
                aria-hidden="true"
              />

              <div className="relative z-20 flex items-center justify-between">
                <span className="font-display rounded-full border border-[#F6DCA7]/30 bg-[#09090a]/55 px-3 py-1 text-base font-bold text-[#F6DCA7] backdrop-blur-md sm:text-lg">
                  {card.num}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F6DCA7]/30 bg-[#09090a]/55 text-[#DFB775] backdrop-blur-md">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              {!card.image && (
                <div className="relative z-20 my-auto flex items-center justify-center">
                  <div className="h-28 w-28 rounded-full border border-[#DFB775]/40 bg-[radial-gradient(circle,#DFB77542_0%,transparent_72%)] transition duration-500 group-hover:scale-110 sm:h-36 sm:w-36" />
                </div>
              )}

              <div className="relative z-20">
                <span className="inline-block rounded-full border border-[#DFB775]/40 bg-[#09090a]/65 px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.24em] text-[#F6DCA7] backdrop-blur-md sm:text-[10px]">
                  {card.tag}
                </span>
                <h3 className="font-display mt-2 text-xl font-bold text-white drop-shadow sm:text-2xl">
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
