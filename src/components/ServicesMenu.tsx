"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Info,
  MapPin,
  Scissors,
  Sparkles,
  Star,
} from "lucide-react";
import { getSalonConfig } from "@/lib/constants";
import {
  STUDIO_INTERIOR_IMAGE,
  getServiceImage,
} from "@/lib/service-images";
import { copy } from "@/lib/translations";
import type { Lang, ServiceItem } from "@/lib/types";

interface ServicesMenuProps {
  lang: Lang;
  services: ServiceItem[];
  dbReady: boolean;
  onSelectService: (service?: ServiceItem) => void;
}

const CATEGORIES = [
  "ALL",
  "HAIR",
  "GROOMING",
  "SKIN",
  "BRIDAL",
  "NAILS",
] as const;

export function ServicesMenu({
  lang,
  services,
  dbReady,
  onSelectService,
}: ServicesMenuProps) {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("ALL");
  const t = copy[lang].services;
  const salon = getSalonConfig();

  const filtered =
    filter === "ALL" ? services : services.filter((s) => s.category === filter);

  const labelMap: Record<(typeof CATEGORIES)[number], string> = {
    ALL: t.all,
    HAIR: t.hair,
    GROOMING: t.grooming,
    SKIN: t.skin,
    BRIDAL: t.bridal,
    NAILS: t.nails,
  };

  return (
    <section
      id="services"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:mb-12 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.3em] text-[#DFB775] sm:text-[11px] sm:tracking-[0.34em]">
            {t.eyebrow}
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-5xl">
            {t.title}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter services">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={filter === cat}
              onClick={() => setFilter(cat)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition sm:px-4 sm:text-xs ${
                filter === cat
                  ? "border-[#DFB775] bg-[#DFB775] text-[#0B0B0C]"
                  : "border-white/15 bg-[#151517] text-white/75 hover:border-[#DFB775]/60"
              }`}
            >
              {labelMap[cat]}
            </button>
          ))}
        </div>
      </div>

      {!dbReady && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-[#DFB775]/30 bg-[#DFB775]/10 px-4 py-3 text-xs text-[#F3D59B] sm:text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#DFB775]" aria-hidden="true" />
          <p>{t.setupBanner}</p>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#151517]/70 p-10 text-center text-sm text-white/55">
          {t.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
          {filtered.map((s, idx) => {
            const imageUrl = getServiceImage(s);
            const title = lang === "pa" ? s.namePa : s.nameEn;
            const desc = lang === "pa" ? s.descPa : s.descEn;

            return (
              <motion.article
                key={s.id}
                initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.42, delay: Math.min(idx * 0.05, 0.25) }}
                className="group flex overflow-hidden rounded-2xl border border-[#DFB775]/25 bg-[#151517]/95 transition hover:border-[#DFB775]/65"
              >
                {imageUrl ? (
                  <div className="relative w-24 shrink-0 self-stretch overflow-hidden bg-[#0B0B0C] min-[400px]:w-28 sm:w-36">
                    <img
                      src={imageUrl}
                      alt={title}
                      loading={idx < 3 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div
                    className="hidden w-24 shrink-0 flex-col items-center justify-center border-r border-white/5 bg-gradient-to-b from-[#1e1a12] to-[#111113] min-[400px]:flex sm:w-28"
                    aria-hidden="true"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DFB775]/35 bg-[#DFB775]/10 text-[#DFB775]">
                      <Scissors className="h-5 w-5" />
                    </div>
                  </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 sm:p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DFB775]">
                      <span>{s.category}</span>
                      {s.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#DFB775]/40 bg-[#DFB775]/12 px-2 py-0.5 text-[9px] text-[#F3D59B]">
                          <Star className="h-2.5 w-2.5 fill-[#DFB775]" aria-hidden="true" />
                          {t.featured}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display mt-1.5 text-sm font-bold leading-snug text-white min-[400px]:text-base sm:text-lg">
                      {title}
                    </h3>

                    <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-[#DFB775]">
                      <span className="font-bold">
                        ₹{s.priceInr.toLocaleString("en-IN")}
                      </span>
                      <span className="text-white/35">·</span>
                      <span className="inline-flex items-center gap-1 text-white/65">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {s.durationMin} {t.mins}
                      </span>
                    </p>

                    <p className="mt-2 text-[11px] leading-relaxed text-white/65 sm:text-xs">
                      {desc}
                    </p>
                  </div>

                  <div className="mt-3.5 flex justify-end sm:mt-4">
                    <button
                      type="button"
                      onClick={() => onSelectService(s)}
                      className="cursor-pointer rounded-full bg-[#DFB775] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:bg-[#F3D59B] active:scale-[0.98] sm:px-5 sm:text-[11px]"
                    >
                      {t.bookThis}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Real Salon Interior Showcase Card right inside Salon Services */}
      <motion.article
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5 }}
        className="mt-6 flex flex-col overflow-hidden rounded-3xl border border-[#DFB775]/30 bg-gradient-to-br from-[#1b1711] via-[#151517] to-[#0f0f10] md:mt-8 md:flex-row"
      >
        <div className="relative h-52 w-full shrink-0 overflow-hidden bg-[#0B0B0C] sm:h-64 md:h-auto md:w-[340px] lg:w-[400px]">
          <img
            src={STUDIO_INTERIOR_IMAGE}
            alt={t.studioTitle}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center transition duration-700 hover:scale-105"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFB775] sm:text-[11px]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.studioEyebrow}
            </p>
            <h3 className="font-display mt-2 text-xl font-bold text-white sm:text-2xl">
              {t.studioTitle}
            </h3>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/65 sm:text-sm">
              {t.studioDesc}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectService(services[0])}
              className="cursor-pointer rounded-full bg-[#DFB775] px-5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:bg-[#F3D59B] active:scale-[0.98]"
            >
              {t.studioCta}
            </button>
            <a
              href={salon.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFB775]/45 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DFB775] transition hover:bg-[#DFB775]/15"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {t.studioDirections}
            </a>
          </div>
        </div>
      </motion.article>
    </section>
  );
}
