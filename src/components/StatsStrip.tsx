"use client";

import { motion } from "framer-motion";
import { copy } from "@/lib/translations";
import type { Lang, StatItem } from "@/lib/types";

interface StatsStripProps {
  lang: Lang;
  stats?: StatItem[];
}

export function StatsStrip({ lang, stats }: StatsStripProps) {
  const items = stats && stats.length > 0 ? stats : copy[lang].stats;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {items.map((item, idx) => (
          <motion.div
            key={`${item.value}-${item.label}-${idx}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="luxury-card group relative overflow-hidden rounded-2xl border border-[#DFB775]/25 px-4 py-5 text-center backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-[#DFB775]/55 sm:px-6 sm:py-6"
          >
            <span
              className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#F6DCA7]/60 to-transparent"
              aria-hidden="true"
            />
            <p className="font-display text-2xl font-bold gold-gradient-text sm:text-3xl">
              {item.value}
            </p>
            <p className="mt-1.5 text-[11px] font-medium tracking-[0.1em] text-white/68 sm:text-xs">
              {item.label}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
