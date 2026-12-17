"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Clock, Scissors } from "lucide-react";
import { copy } from "@/lib/translations";
import type { Lang, ServiceItem } from "@/lib/types";

interface ServicesMenuProps {
  lang: Lang;
  services: ServiceItem[];
  dbReady: boolean;
  onSelectService: (service: ServiceItem) => void;
}

const CATEGORIES = ["ALL", "HAIR", "GROOMING", "SKIN", "BRIDAL"] as const;

export function ServicesMenu({
  lang,
  services,
  dbReady,
  onSelectService,
}: ServicesMenuProps) {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("ALL");
  const t = copy[lang].services;

  const filtered =
    filter === "ALL" ? services : services.filter((s) => s.category === filter);

  const labelMap: Record<(typeof CATEGORIES)[number], string> = {
    ALL: t.all,
    HAIR: t.hair,
    GROOMING: t.grooming,
    SKIN: t.skin,
    BRIDAL: t.bridal,
  };

  return (
    <section
      id="services"
      className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24"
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
        <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#DFB775]/40 bg-[#DFB775]/10 p-4 text-xs text-[#F3D59B] sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DFB775]" />
          <p>{t.setupBanner}</p>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#151517]/70 p-10 text-center text-sm text-white/55">
          {t.empty}
        </div>
      ) : (
        <div className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s, idx) => (
            <motion.article
              key={s.id}
              initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
              className="flex flex-col justify-between rounded-2xl border border-[#DFB775]/20 bg-[#151517]/90 p-5 transition hover:border-[#DFB775]/60 sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.2em] text-[#DFB775] sm:text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                    {s.category}
                  </span>
                  <span className="flex items-center gap-1 text-white/55">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {s.durationMin} {t.mins}
                  </span>
                </div>

                <h3 className="font-display mt-3.5 text-lg font-bold leading-snug text-white sm:mt-4 sm:text-xl">
                  {lang === "pa" ? s.namePa : s.nameEn}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/60 sm:text-sm">
                  {lang === "pa" ? s.descPa : s.descEn}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 sm:mt-6">
                <span className="font-display text-xl font-bold gold-gradient-text sm:text-2xl">
                  ₹{s.priceInr.toLocaleString("en-IN")}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectService(s)}
                  className="cursor-pointer rounded-full border border-[#DFB775]/60 px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#DFB775] transition hover:bg-[#DFB775] hover:text-[#0B0B0C] active:scale-[0.98] sm:text-xs"
                >
                  {t.bookThis}
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
