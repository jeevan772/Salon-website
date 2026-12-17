"use client";

import { motion } from "framer-motion";
import { copy } from "@/lib/translations";
import type { Lang } from "@/lib/types";

export function StatsStrip({ lang }: { lang: Lang }) {
  const stats = copy[lang].stats;

  return (
    <section className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-12">
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {stats.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="rounded-2xl border border-[#DFB775]/20 bg-[#151517]/80 px-4 py-5 text-center sm:px-6 sm:py-6"
          >
            <p className="font-display text-2xl font-bold gold-gradient-text sm:text-3xl">
              {item.value}
            </p>
            <p className="mt-1 text-[11px] font-medium tracking-[0.08em] text-white/65 sm:text-xs">
              {item.label}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
