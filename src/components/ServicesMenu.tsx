"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  MapPin,
  Scissors,
  Sparkles,
  Star,
} from "lucide-react";
import { resolveMapsUrl } from "@/lib/content-schema";
import {
  STUDIO_INTERIOR_IMAGE,
  getServiceImage,
  getServiceImagePosition,
} from "@/lib/service-images";
import { copy } from "@/lib/translations";
import type { Lang, SalonInfo, ServiceItem } from "@/lib/types";

interface ServicesMenuProps {
  lang: Lang;
  services: ServiceItem[];
  salon: SalonInfo;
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
  salon,
  onSelectService,
}: ServicesMenuProps) {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("ALL");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [studioImgFailed, setStudioImgFailed] = useState(false);
  const t = copy[lang].services;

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

  const studioImgSrc =
    !studioImgFailed && salon.studioImageUrl
      ? salon.studioImageUrl
      : STUDIO_INTERIOR_IMAGE;
  const mapsUrl = resolveMapsUrl(salon);
  const studioEyebrow = lang === "pa" ? salon.studioEyebrowPa : salon.studioEyebrowEn;
  const studioTitle = lang === "pa" ? salon.studioTitlePa : salon.studioTitleEn;
  const studioDesc = lang === "pa" ? salon.studioDescPa : salon.studioDescEn;

  return (
    <section
      id="services"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="gold-divider mb-12 sm:mb-16" aria-hidden="true" />

      <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:mb-12 md:flex-row md:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-[#DFB775] sm:text-[11px] sm:tracking-[0.34em]">
            <span className="h-[1px] w-6 bg-[#DFB775]/70" aria-hidden="true" />
            {t.eyebrow}
          </p>
          <h2 className="font-display mt-2.5 text-3xl font-bold tracking-wide gold-gradient-text sm:text-5xl">
            {t.title}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter services">
          {CATEGORIES.filter(
            (cat) => cat === "ALL" || services.some((s) => s.category === cat)
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={filter === cat}
              onClick={() => setFilter(cat)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition duration-300 min-[400px]:px-3.5 min-[400px]:text-[11px] sm:px-4 sm:text-xs ${
                filter === cat
                  ? "gold-btn border-[#F6DCA7]/80 font-bold"
                  : "border-white/15 bg-[#141315]/90 text-white/75 hover:border-[#DFB775]/60 hover:text-[#F6DCA7]"
              }`}
            >
              {labelMap[cat]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="luxury-card rounded-2xl border border-white/10 p-10 text-center text-sm text-white/55">
          {t.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
          {filtered.map((s, idx) => {
            const candidateImg = getServiceImage(s);
            const imageUrl =
              candidateImg && !brokenImages[s.id] ? candidateImg : undefined;
            const imagePos = imageUrl
              ? getServiceImagePosition(imageUrl)
              : "object-center";
            const title = lang === "pa" ? s.namePa : s.nameEn;
            const desc = lang === "pa" ? s.descPa : s.descEn;

            return (
              <motion.article
                key={s.id}
                initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
                className="luxury-card group relative flex overflow-hidden rounded-2xl border border-[#DFB775]/25 transition duration-300 hover:-translate-y-0.5 hover:border-[#DFB775]/65"
              >
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[1px] bg-gradient-to-r from-transparent via-[#F6DCA7]/60 to-transparent opacity-0 transition duration-300 group-hover:opacity-100"
                  aria-hidden="true"
                />

                {imageUrl ? (
                  <div className="relative w-28 shrink-0 self-stretch overflow-hidden bg-[#0B0B0C] min-[400px]:w-32 sm:w-40">
                    <img
                      src={imageUrl}
                      alt={title}
                      loading={idx < 6 ? "eager" : "lazy"}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [s.id]: true }))
                      }
                      className={`h-full w-full object-cover ${imagePos} transition duration-700 group-hover:scale-[1.06]`}
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-[#141315]/95"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090a]/45 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                ) : (
                  <div
                    className="hidden w-24 shrink-0 flex-col items-center justify-center border-r border-[#DFB775]/15 bg-gradient-to-b from-[#201b13] to-[#111012] min-[400px]:flex sm:w-28"
                    aria-hidden="true"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DFB775]/35 bg-[radial-gradient(circle,#DFB77526_0%,transparent_72%)] text-[#F3D59B] shadow-[0_0_24px_rgba(223,183,117,0.18)]">
                      <Scissors className="h-5 w-5" />
                    </div>
                  </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 sm:p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DFB775]">
                      <span>{s.category}</span>
                      {s.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#DFB775]/45 bg-[#DFB775]/15 px-2 py-0.5 text-[9px] text-[#F6DCA7] shadow-[0_0_12px_rgba(223,183,117,0.18)]">
                          <Star className="h-2.5 w-2.5 fill-[#DFB775]" aria-hidden="true" />
                          {t.featured}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display mt-1.5 text-sm font-bold leading-snug text-white min-[400px]:text-base sm:text-lg">
                      {title}
                    </h3>

                    <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs sm:text-sm">
                      <span className="font-display font-bold tracking-wide gold-gradient-text">
                        ₹{s.priceInr.toLocaleString("en-IN")}
                      </span>
                      <span className="text-white/30">·</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-white/65 sm:text-xs">
                        <Clock className="h-3 w-3 text-[#DFB775]/80" aria-hidden="true" />
                        {s.durationMin} {t.mins}
                      </span>
                    </p>

                    <p className="mt-2 border-t border-white/8 pt-2 text-[11px] leading-relaxed text-white/65 sm:text-xs">
                      {desc}
                    </p>
                  </div>

                  <div className="mt-3.5 flex justify-end sm:mt-4">
                    <button
                      type="button"
                      onClick={() => onSelectService(s)}
                      className="gold-btn cursor-pointer rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] transition active:scale-[0.97] sm:px-5 sm:text-[11px]"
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

      <motion.article
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.55 }}
        className="luxury-card group relative mt-7 flex flex-col overflow-hidden rounded-3xl border border-[#DFB775]/35 md:mt-9 md:flex-row"
      >
        <div className="relative h-56 w-full shrink-0 overflow-hidden bg-[#0B0B0C] sm:h-72 md:h-auto md:w-[370px] lg:w-[440px]">
          <img
            src={studioImgSrc}
            alt={studioTitle}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setStudioImgFailed(true)}
            className="h-full w-full object-cover object-center transition duration-700 group-hover:scale-105"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090a]/75 via-transparent to-[#09090a]/20 md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#141315]/95"
            aria-hidden="true"
          />
          <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#F6DCA7]/35 bg-[#09090a]/75 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#F6DCA7] backdrop-blur-md">
            <MapPin className="h-3 w-3 text-[#DFB775]" aria-hidden="true" />
            {lang === "pa" ? "ਜਲਾਲਾਬਾਦ (ਪੱਛਮ)" : "JALALABAD (W)"}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#DFB775] sm:text-[11px]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {studioEyebrow}
            </p>
            <h3 className="font-display mt-2 text-xl font-bold tracking-wide text-white sm:text-2xl lg:text-3xl">
              {studioTitle}
            </h3>
            <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-white/70 sm:text-sm">
              {studioDesc}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-[#F3D59B]">
              <Clock className="h-3 w-3 text-[#DFB775]" aria-hidden="true" />
              {lang === "pa" ? salon.hoursPa : salon.hoursEn}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectService(services[0])}
              className="gold-btn cursor-pointer rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] transition active:scale-[0.97]"
            >
              {t.studioCta}
            </button>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFB775]/50 bg-[#0b0b0c]/40 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3D59B] backdrop-blur-sm transition hover:border-[#F6DCA7] hover:bg-[#DFB775]/15"
            >
              <MapPin className="h-3.5 w-3.5 text-[#DFB775]" aria-hidden="true" />
              {t.studioDirections}
            </a>
          </div>
        </div>
      </motion.article>
    </section>
  );
}
