# SANDEEP KAMBOJ — Unisex Salon (Full-Stack Next.js)

Obsidian (`#0B0B0C`) & Champagne Gold (`#DFB775`) luxury full-stack hair salon web app with **pure scroll-driven animations (no `<video>` tags)**, bilingual **EN / ਪੰਜਾਬੀ** interface, live **SQLite + Prisma** booking & availability engine, protected **Admin Dashboard** (Bookings + Services CRUD), **PWA installability**, and **Capacitor-ready** mobile app configuration.

---

## 1. Local Setup (ਸਥਾਨਕ ਕੰਪਿਊਟਰ 'ਤੇ ਚਲਾਓ)

```bash
cd the-Sandeep Kamboj-salon

# 1. Environment file ਬਣਾਓ (.env ਨੂੰ GitHub 'ਤੇ ਕਦੇ upload ਨਾ ਕਰੋ)
cp .env.example .env
# Windows PowerShell ਵਿੱਚ:
# Copy-Item .env.example .env

# 2. .env ਵਿੱਚ ADMIN_PASSWORD ਅਤੇ SESSION_SECRET ਬਦਲੋ
# Random secret generate ਕਰਨ ਲਈ:
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 3. Packages ਇੰਸਟਾਲ ਕਰੋ
npm install

# 4. Database ਤਿਆਰ ਕਰਕੇ default services seed ਕਰੋ
npm run db:setup

# 5. Dev server ਚਲਾਓ
npm run dev
```

* **Website:** `http://localhost:3000`
* **Admin Panel:** `http://localhost:3000/admin` (login with `ADMIN_PASSWORD` from `.env`)
* **Health Check:** `http://localhost:3000/api/health`

Production check before pushing to Git:
```bash
npm run typecheck
npm run lint
npm run build
npm start
```

---

## 2. Debug & Mobile Fixes Included (ਕੀ-ਕੀ ਚੈੱਕ ਤੇ ਠੀਕ ਕੀਤਾ ਗਿਆ)

* **Zero `<video>` tags:** All hero, marquee, horizontal gallery, stats, before/after clip-path, and service card reveals run purely on Framer Motion scroll transforms (`60fps`).
* **iOS Safari / Android WebView SVG Rotation Fix:** `LooksLogo` now rotates outer white rings and inner gold ring using stacked HTML `<motion.div>` layers instead of SVG `<motion.g>` pixel `transform-origin`, preventing off-center ring wobble on mobile WebViews.
* **Small-Screen (`320px`) to Large-Screen (`4K`) Responsive Fixes:**
  * Compact sticky header with mobile **hamburger navigation drawer** (`< md`).
  * `100dvh` instead of `100vh` across sticky sections and drawers so collapsing browser bars don't cause jumps.
  * Dynamic `ResizeObserver` pixel calculation in `SignatureLooks` so horizontal scroll cards always end flush on phones, tablets, laptops, and ultrawide monitors.
  * Full-bleed oversized `DiagonalMarquee` (`-mx-12 w-[calc(100%+6rem)]`) so rotated edges never expose gaps.
  * Touch-friendly `Before & After` slider using `touch-pan-y` on the container and `touch-none` + `setPointerCapture` on the divider pill (vertical page scrolling never gets trapped!).
  * Safe-area inset padding (`viewport-fit=cover`, `env(safe-area-inset-*)`) for notched phones and standalone apps.
* **Backend & Security Fixes:**
  * Normalized phone numbers before duplicate booking checks.
  * IST (`Asia/Kolkata`) date validation (`minDate`) preventing off-by-one midnight bugs.
  * Live `/api/availability?date=YYYY-MM-DD` slot counts with transactional `MAX_CHAIRS_PER_SLOT` enforcement (zero PII leaked).
  * SHA-256 constant-time password verification + login rate limiting + protocol-aware `Secure` cookie flag (works on both `http://localhost:3000` with `npm start` and live HTTPS domains!).
  * Safe CSV export escaping spreadsheet formula injection (`=`, `+`, `-`, `@`).
  * Full **Services CRUD** (Add / Edit / Hide / Delete with `409 Conflict` guard when bookings exist).
  * Fixed `LooksLogo` responsive size override in sticky header.
  * `BookingDrawer` resets form cleanly on close after confirmation, locks background scroll, and supports `Escape`.
* **Resilient Pages:** Custom obsidian-and-gold `loading.tsx`, `error.tsx`, `not-found.tsx`, and a non-crashing DB setup banner in `page.tsx` if `npm run db:setup` hasn't run yet.

---

## 3. Convert to Android / iOS App (PWA + Capacitor)

### Option A — Instant Installable PWA (No Play Store build needed)
Already configured with `public/manifest.json`, `public/sw.js`, and generated PNG app icons inside `public/icons/`. Deploy over HTTPS, open in Chrome/Safari, and tap **Add to Home Screen**.

### Option B — Android / iOS App via Capacitor
Because this is a **full-stack app** (Next.js API routes + database), deploy the web project to HTTPS hosting first (e.g., Vercel / Railway / Render with PostgreSQL), then wrap the live HTTPS URL inside Capacitor:

1. Update `server.url` in `capacitor.config.json` to your live HTTPS domain.
2. Run:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
3. Build your APK / AAB inside Android Studio (`Build → Build Bundle(s) / APK(s)`).

---

## 4. Deploy to Vercel + PostgreSQL

SQLite (`file:./dev.db`) works great locally, **but serverless hosts like Vercel do not persist local SQLite files**. For production:

1. Create a PostgreSQL database (Neon / Supabase / Railway).
2. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
3. Set `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, and `NEXT_PUBLIC_*` variables in Vercel Project Settings.
4. Run `npx prisma db push && npm run db:seed` against the production `DATABASE_URL`.

---

## 5. Upload to GitHub (Git ਕਮਾਂਡਾਂ)

`.gitignore` already excludes `node_modules/`, `.next/`, `.env`, `*.db`, `android/`, and `ios/`.

```bash
git init
git add .
git status   # Confirm .env and *.db are NOT listed!
git commit -m "Initial commit: SANDEEP KAMBOJ full-stack salon app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/the-Sandeep Kamboj-salon.git
git push -u origin main
```

---

## 6. Customizing Salon Photos & Details

* **Real salon photos:** Place images inside `public/images/` and drop `<img src="/images/look-1.jpg" ... />` inside `SignatureLooks.tsx` and `CraftShowcase.tsx`.
* **Phone / Address / Hours / WhatsApp:** Update `.env` (`NEXT_PUBLIC_*`) — no component code edits required!
* **Default services & prices:** Edit `src/lib/default-services.ts` (before first seed) or edit live directly inside **`/admin → Services`**.
