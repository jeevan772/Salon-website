"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { LooksLogo } from "./LooksLogo";
import { HeroScroll } from "./HeroScroll";
import { DiagonalMarquee } from "./DiagonalMarquee";
import { SignatureLooks } from "./SignatureLooks";
import { StatsStrip } from "./StatsStrip";
import { CraftShowcase } from "./CraftShowcase";
import { ServicesMenu } from "./ServicesMenu";
import { BookingDrawer } from "./BookingDrawer";
import { normalizeWhatsAppDigits } from "@/lib/constants";
import { resolveMapsUrl } from "@/lib/content-schema";
import { copy } from "@/lib/translations";
import type { Lang, SalonContent, ServiceItem } from "@/lib/types";

interface SalonExperienceProps {
  content: SalonContent;
}

export function SalonExperience({ content }: SalonExperienceProps) {
  const [lang, setLang] = useState<Lang>("en");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30 });
  const t = copy[lang];
  const salon = content.salon;
  const mapsUrl = resolveMapsUrl(salon);

  const activeServices = useMemo(
    () =>
      content.services
        .filter((s) => s.active)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [content.services]
  );

  const sortedLooks = useMemo(
    () => [...content.signatureLooks].sort((a, b) => a.sortOrder - b.sortOrder),
    [content.signatureLooks]
  );

  const announcement =
    lang === "pa" ? salon.announcementPa || salon.announcementEn : salon.announcementEn;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openBooking = (service?: ServiceItem) => {
    setMobileMenuOpen(false);
    setSelectedServiceId(service?.id);
    setDrawerOpen(true);
  };

  const toggleLang = () => setLang((prev) => (prev === "en" ? "pa" : "en"));

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full">
        <motion.div
          style={{ scaleX }}
          className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#B88F4F] via-[#F3D59B] to-[#DFB775]"
          aria-hidden="true"
        />

        <header
          className={`safe-pt fixed left-0 right-0 top-[3px] z-40 border-b transition-colors duration-300 ${
            scrolled
              ? "border-[#DFB775]/20 bg-[#0B0B0C]/92 backdrop-blur-lg"
              : "border-white/10 bg-[#0B0B0C]/75 backdrop-blur-md"
          }`}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-1.5 px-2.5 py-2.5 sm:gap-2 sm:px-6 sm:py-3">
            <a href="#" className="flex min-w-0 shrink items-center gap-1.5 sm:gap-3">
              <LooksLogo className="h-9 w-9 shrink-0 sm:h-11 sm:w-11" />
              <div className="min-w-0 leading-none">
                <span className="font-display block whitespace-nowrap text-xs font-bold tracking-[0.06em] text-[#DFB775] min-[390px]:text-sm min-[390px]:tracking-[0.12em] sm:text-base sm:tracking-[0.2em]">
                  {salon.name.toUpperCase() === "SANDEEP KAMBOJ" ? (
                    <>
                      <span className="hidden min-[440px]:inline">THE </span>SANDEEP KAMBOJ
                    </>
                  ) : (
                    salon.name
                  )}
                </span>
                <span className="hidden text-[9px] tracking-[0.24em] text-white/70 min-[440px]:block">
                  UNISEX SALON
                </span>
              </div>
            </a>

            <nav className="hidden items-center gap-6 text-xs font-medium uppercase tracking-[0.16em] text-white/75 md:flex lg:gap-7">
              <a href="#Sandeep Kamboj" className="transition hover:text-[#DFB775]">
                {t.nav.Sandeep Kamboj}
              </a>
              <a href="#craft" className="transition hover:text-[#DFB775]">
                {t.nav.craft}
              </a>
              <a href="#services" className="transition hover:text-[#DFB775]">
                {t.nav.services}
              </a>
              <Link
                href="/admin"
                className="flex items-center gap-1 transition hover:text-[#DFB775]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t.nav.admin}
              </Link>
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={toggleLang}
                aria-label="Toggle language"
                className="flex cursor-pointer items-center gap-1 rounded-full border border-white/20 px-2.5 py-1.5 text-[11px] font-semibold text-white/90 transition hover:border-[#DFB775] sm:px-3"
              >
                <Globe className="h-3.5 w-3.5 text-[#DFB775]" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {lang === "en" ? "ਪੰਜਾਬੀ" : "EN"}
                </span>
                <span className="sm:hidden">{lang === "en" ? "ਪੰ" : "EN"}</span>
              </button>

              <button
                type="button"
                onClick={() => openBooking()}
                className="gold-btn cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] transition active:scale-[0.98] min-[390px]:px-3 min-[390px]:tracking-[0.14em] sm:px-4 sm:text-[11px] sm:tracking-[0.16em]"
              >
                <span className="min-[390px]:hidden">
                  {lang === "en" ? "Book" : "ਬੁੱਕ"}
                </span>
                <span className="hidden min-[390px]:inline">{t.nav.book}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label={mobileMenuOpen ? t.nav.close : t.nav.menu}
                aria-expanded={mobileMenuOpen}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/85 transition hover:border-[#DFB775] md:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="absolute inset-0 bg-black/75 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: "-100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-100%" }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className="safe-pt relative z-10 border-b border-[#DFB775]/30 bg-[#0B0B0C] px-5 pb-6 pt-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-display text-lg font-bold tracking-[0.2em] text-[#DFB775]">
                    {salon.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label={t.nav.close}
                    className="cursor-pointer rounded-full border border-white/20 p-2 text-white/80"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="mt-4 flex flex-col gap-1 text-sm font-medium tracking-[0.1em] text-white/85">
                  <a
                    href="#Sandeep Kamboj"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-3 transition hover:bg-white/5 hover:text-[#DFB775]"
                  >
                    {t.nav.Sandeep Kamboj}
                  </a>
                  <a
                    href="#craft"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-3 transition hover:bg-white/5 hover:text-[#DFB775]"
                  >
                    {t.nav.craft}
                  </a>
                  <a
                    href="#services"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-3 transition hover:bg-white/5 hover:text-[#DFB775]"
                  >
                    {t.nav.services}
                  </a>
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-3 transition hover:bg-white/5 hover:text-[#DFB775]"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#DFB775]" />
                    {t.nav.admin}
                  </Link>
                </nav>

                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="gold-btn mt-5 w-full cursor-pointer rounded-full py-3 text-xs font-bold uppercase tracking-[0.2em]"
                >
                  {t.nav.book}
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <main>
          <HeroScroll
            lang={lang}
            announcement={announcement}
            onBookClick={() => openBooking()}
          />
          <DiagonalMarquee />
          <SignatureLooks lang={lang} Sandeep Kamboj={sortedLooks} />
          <StatsStrip
            lang={lang}
            stats={lang === "pa" ? salon.statsPa : salon.statsEn}
          />
          <CraftShowcase
            lang={lang}
            beforeImageUrl={salon.beforeImageUrl}
            afterImageUrl={salon.afterImageUrl}
          />
          <ServicesMenu
            lang={lang}
            services={activeServices}
            salon={salon}
            onSelectService={(service) => openBooking(service)}
          />
        </main>

        <footer className="safe-pb border-t border-[#DFB775]/20 bg-[#070708] px-5 pt-12 sm:px-6 sm:pt-16">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
              <LooksLogo size={68} />
              <div>
                <h4 className="font-display text-lg font-bold tracking-[0.2em] text-[#DFB775]">
                  {salon.name}
                </h4>
                <p className="mt-1 max-w-sm text-xs text-white/55">
                  {lang === "pa" ? salon.taglinePa : salon.taglineEn}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-white/65">
              <p>{lang === "pa" ? salon.hoursPa : salon.hoursEn}</p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 transition hover:text-[#DFB775] md:justify-end"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#DFB775]" />
                <span>{lang === "pa" ? salon.addressPa : salon.addressEn}</span>
              </a>
              <p className="flex items-center justify-center gap-1.5 text-white/80 md:justify-end">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#DFB775]" />
                <a
                  href={`tel:+${normalizeWhatsAppDigits(salon.phoneDisplay)}`}
                  className="transition hover:text-[#DFB775]"
                >
                  {salon.phoneDisplay}
                </a>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 md:justify-end">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/80 hover:border-[#DFB775] hover:text-[#DFB775]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#DFB775]" />
                  {t.footer.directions}
                </a>
                <a
                  href={`tel:+${normalizeWhatsAppDigits(salon.phoneDisplay)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/80 hover:border-[#DFB775] hover:text-[#DFB775]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#DFB775]" />
                  {t.footer.call}
                </a>
                <a
                  href={`https://wa.me/${salon.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DFB775]/40 px-3 py-1.5 text-[11px] text-[#DFB775] hover:bg-[#DFB775] hover:text-[#0B0B0C]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  {t.footer.whatsapp}
                </a>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/65 hover:border-[#DFB775] hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t.footer.admin}
                </Link>
              </div>
            </div>
          </div>
        </footer>

        <BookingDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          lang={lang}
          services={activeServices}
          salon={salon}
          dbReady={false}
          preselectedServiceId={selectedServiceId}
        />
      </div>
    </MotionConfig>
  );
}
