import Link from "next/link";

/**
 * Admin Panel is intentionally paused / commented out (no database active).
 * To restore it later, uncomment the full original component below and re-enable
 * the /admin links in src/components/SalonExperience.tsx plus the API routes.
 */
export default function AdminPausedPage() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#09090a] px-6 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#DFB775]">
        THE LOOKS
      </p>
      <h1 className="font-display mt-3 text-3xl font-bold gold-gradient-text sm:text-4xl">
        Admin Panel Paused
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
        The staff admin dashboard is currently disabled while bookings run
        directly via WhatsApp.
      </p>
      <Link
        href="/"
        className="gold-btn mt-7 inline-flex items-center rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em]"
      >
        Back to Website
      </Link>
    </main>
  );
}

/* ============================================================================
 * ORIGINAL ADMIN PANEL CODE (Preserved as line comments for future use)
 * ============================================================================ */
// "use client";
//
// import { useCallback, useEffect, useMemo, useState } from "react";
// import Link from "next/link";
// import {
//   ArrowLeft,
//   Download,
//   Edit3,
//   Eye,
//   EyeOff,
//   Loader2,
//   Lock,
//   LogOut,
//   MessageCircle,
//   Plus,
//   RefreshCw,
//   Scissors,
//   Search,
//   Trash2,
//   X,
// } from "lucide-react";
// import {
//   BOOKING_STATUSES,
//   SERVICE_CATEGORIES,
//   csvEscape,
//   normalizeWhatsAppDigits,
// } from "@/lib/constants";
// import type { AdminStats, BookingRecord, ServiceItem } from "@/lib/types";
//
// type AdminTab = "BOOKINGS" | "SERVICES";
//
// const EMPTY_STATS: AdminStats = {
//   total: 0,
//   pending: 0,
//   confirmed: 0,
//   completed: 0,
//   revenue: 0,
// };
//
// const EMPTY_FORM = {
//   category: "HAIR",
//   nameEn: "",
//   namePa: "",
//   descEn: "",
//   descPa: "",
//   priceInr: "799",
//   durationMin: "45",
//   sortOrder: "10",
//   featured: false,
//   active: true,
// };
//
// export default function AdminPage() {
//   const [authed, setAuthed] = useState(false);
//   const [checking, setChecking] = useState(true);
//   const [tab, setTab] = useState<AdminTab>("BOOKINGS");
//
//   // Login state
//   const [password, setPassword] = useState("");
//   const [showPwd, setShowPwd] = useState(false);
//   const [loginBusy, setLoginBusy] = useState(false);
//   const [loginError, setLoginError] = useState("");
//
//   // Data state
//   const [bookings, setBookings] = useState<BookingRecord[]>([]);
//   const [services, setServices] = useState<ServiceItem[]>([]);
//   const [stats, setStats] = useState<AdminStats>(EMPTY_STATS);
//   const [query, setQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState<string>("ALL");
//   const [busyId, setBusyId] = useState<string | null>(null);
//   const [refreshing, setRefreshing] = useState(false);
//   const [banner, setBanner] = useState<{ kind: "error" | "ok"; msg: string } | null>(
//     null
//   );
//
//   // Service editor modal state
//   const [editorOpen, setEditorOpen] = useState(false);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [form, setForm] = useState(EMPTY_FORM);
//   const [savingService, setSavingService] = useState(false);
//
//   const flash = useCallback((kind: "error" | "ok", msg: string) => {
//     setBanner({ kind, msg });
//   }, []);
//
//   const loadAll = useCallback(async (isRefresh = false) => {
//     if (isRefresh) setRefreshing(true);
//     else setChecking(true);
//
//     try {
//       const [bRes, sRes] = await Promise.all([
//         fetch("/api/admin/bookings", { cache: "no-store" }),
//         fetch("/api/admin/services", { cache: "no-store" }),
//       ]);
//
//       if (bRes.status === 401 || sRes.status === 401) {
//         setAuthed(false);
//         return;
//       }
//
//       if (!bRes.ok || !sRes.ok) {
//         const errData = await (!bRes.ok ? bRes : sRes).json().catch(() => ({}));
//         const msg = errData.error || "Could not load dashboard data. Check DB setup.";
//         if (isRefresh) {
//           setBanner({ kind: "error", msg });
//         } else {
//           setLoginError(msg);
//         }
//         return;
//       }
//
//       const [bData, sData] = await Promise.all([bRes.json(), sRes.json()]);
//       setBookings(bData.bookings || []);
//       setStats(bData.stats || EMPTY_STATS);
//       setServices(sData.services || []);
//       setAuthed(true);
//     } catch {
//       setBanner({ kind: "error", msg: "Network error while loading dashboard." });
//     } finally {
//       setChecking(false);
//       setRefreshing(false);
//     }
//   }, []);
//
//   useEffect(() => {
//     loadAll(false);
//   }, [loadAll]);
//
//   useEffect(() => {
//     if (!editorOpen) return;
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") setEditorOpen(false);
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [editorOpen]);
//
//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoginError("");
//     setLoginBusy(true);
//     try {
//       const res = await fetch("/api/admin/login", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ password }),
//       });
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         setLoginError(data.error || "Incorrect admin password.");
//         return;
//       }
//       setPassword("");
//       setBanner(null);
//       await loadAll(false);
//     } catch {
//       setLoginError("Could not reach server.");
//     } finally {
//       setLoginBusy(false);
//     }
//   };
//
//   const handleLogout = async () => {
//     await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
//     setAuthed(false);
//     setBookings([]);
//     setServices([]);
//     setStats(EMPTY_STATS);
//   };
//
//   const handleStatusChange = async (id: string, status: string) => {
//     setBusyId(id);
//     try {
//       const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ status }),
//       });
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) throw new Error(data.error || "Status update failed.");
//       flash("ok", "Booking status updated.");
//       await loadAll(true);
//     } catch (err) {
//       flash("error", err instanceof Error ? err.message : "Status update failed.");
//     } finally {
//       setBusyId(null);
//     }
//   };
//
//   const handleDeleteBooking = async (id: string, refCode: string) => {
//     if (!window.confirm(`Delete booking ${refCode}? This cannot be undone.`)) return;
//     setBusyId(id);
//     try {
//       const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
//         method: "DELETE",
//       });
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) throw new Error(data.error || "Could not delete booking.");
//       flash("ok", `Deleted booking ${refCode}.`);
//       await loadAll(true);
//     } catch (err) {
//       flash("error", err instanceof Error ? err.message : "Delete failed.");
//     } finally {
//       setBusyId(null);
//     }
//   };
//
//   const exportCsv = () => {
//     const header = ["Ref", "Client", "Phone", "Service", "Date", "Time", "Price", "Status", "Note"]
//       .map(csvEscape)
//       .join(",");
//     const rows = filteredBookings.map((b) =>
//       [
//         b.refCode,
//         b.clientName,
//         b.phone,
//         b.service.nameEn,
//         b.date,
//         b.timeSlot,
//         b.priceInr,
//         b.status,
//         b.stylistNote ?? "",
//       ]
//         .map(csvEscape)
//         .join(",")
//     );
//     const blob = new Blob([[header, ...rows].join("\n")], {
//       type: "text/csv;charset=utf-8",
//     });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "the-looks-bookings.csv";
//     document.body.appendChild(a);
//     a.click();
//     a.remove();
//     URL.revokeObjectURL(url);
//   };
//
//   const filteredBookings = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     return bookings.filter((b) => {
//       if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
//       if (!q) return true;
//       return `${b.refCode} ${b.clientName} ${b.phone} ${b.service.nameEn} ${b.date}`
//         .toLowerCase()
//         .includes(q);
//     });
//   }, [bookings, query, statusFilter]);
//
//   const buildWhatsAppLink = (b: BookingRecord) => {
//     const full = normalizeWhatsAppDigits(b.phone);
//     const msg = encodeURIComponent(
//       `Hi ${b.clientName}, your THE LOOKS appointment (${b.refCode}) for ${b.service.nameEn} on ${b.date} at ${b.timeSlot} is ${b.status}.`
//     );
//     return `https://wa.me/${full}?text=${msg}`;
//   };
//
//   // Service Editor Handlers
//   const openCreateService = () => {
//     setEditingId(null);
//     setForm({ ...EMPTY_FORM, sortOrder: String(services.length + 1) });
//     setEditorOpen(true);
//   };
//
//   const openEditService = (s: ServiceItem) => {
//     setEditingId(s.id);
//     setForm({
//       category: s.category,
//       nameEn: s.nameEn,
//       namePa: s.namePa,
//       descEn: s.descEn,
//       descPa: s.descPa,
//       priceInr: String(s.priceInr),
//       durationMin: String(s.durationMin),
//       sortOrder: String(s.sortOrder),
//       featured: s.featured,
//       active: s.active,
//     });
//     setEditorOpen(true);
//   };
//
//   const handleSaveService = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setSavingService(true);
//     setBanner(null);
//
//     const payload = {
//       category: form.category,
//       nameEn: form.nameEn.trim(),
//       namePa: form.namePa.trim() || form.nameEn.trim(),
//       descEn: form.descEn.trim(),
//       descPa: form.descPa.trim() || form.descEn.trim(),
//       priceInr: Number(form.priceInr),
//       durationMin: Number(form.durationMin),
//       sortOrder: Number(form.sortOrder || 10),
//       featured: form.featured,
//       active: form.active,
//     };
//
//     try {
//       const url = editingId
//         ? `/api/admin/services/${encodeURIComponent(editingId)}`
//         : "/api/admin/services";
//       const method = editingId ? "PATCH" : "POST";
//
//       const res = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) throw new Error(data.error || "Could not save service.");
//
//       setEditorOpen(false);
//       flash("ok", editingId ? "Service updated." : "New service added.");
//       await loadAll(true);
//     } catch (err) {
//       flash("error", err instanceof Error ? err.message : "Could not save service.");
//     } finally {
//       setSavingService(false);
//     }
//   };
//
//   const handleToggleServiceActive = async (s: ServiceItem) => {
//     setBusyId(s.id);
//     try {
//       const res = await fetch(`/api/admin/services/${encodeURIComponent(s.id)}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ active: !s.active }),
//       });
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) throw new Error(data.error || "Could not update service.");
//       flash("ok", s.active ? "Service hidden from site." : "Service is now live.");
//       await loadAll(true);
//     } catch (err) {
//       flash("error", err instanceof Error ? err.message : "Update failed.");
//     } finally {
//       setBusyId(null);
//     }
//   };
//
//   const handleDeleteService = async (s: ServiceItem) => {
//     if (!window.confirm(`Delete service "${s.nameEn}"?`)) return;
//     setBusyId(s.id);
//     try {
//       const res = await fetch(`/api/admin/services/${encodeURIComponent(s.id)}`, {
//         method: "DELETE",
//       });
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) throw new Error(data.error || "Could not delete service.");
//       flash("ok", `Deleted "${s.nameEn}".`);
//       await loadAll(true);
//     } catch (err) {
//       flash("error", err instanceof Error ? err.message : "Delete failed.");
//     } finally {
//       setBusyId(null);
//     }
//   };
//
//   if (checking) {
//     return (
//       <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-[#0B0B0C] text-sm text-[#DFB775]">
//         <Loader2 className="h-6 w-6 animate-spin" />
//         <span>Loading admin panel...</span>
//       </div>
//     );
//   }
//
//   if (!authed) {
//     return (
//       <div className="safe-pt safe-pb flex min-h-[100dvh] items-center justify-center bg-[#0B0B0C] px-4">
//         <form
//           onSubmit={handleLogin}
//           className="w-full max-w-sm rounded-3xl border border-[#DFB775]/30 bg-[#151517] p-7 sm:p-8"
//         >
//           <div className="mb-6 flex items-center gap-3">
//             <Lock className="h-5 w-5 text-[#DFB775]" />
//             <h1 className="font-display text-xl font-bold text-white">
//               THE LOOKS Admin
//             </h1>
//           </div>
//
//           {loginError && (
//             <p
//               role="alert"
//               className="mb-4 rounded-xl border border-red-500/35 bg-red-500/15 p-3 text-xs text-red-200"
//             >
//               {loginError}
//             </p>
//           )}
//
//           <div className="relative">
//             <input
//               type={showPwd ? "text" : "password"}
//               required
//               autoComplete="current-password"
//               placeholder="Admin Password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-4 py-3 pr-11 text-sm text-white outline-none focus:border-[#DFB775]"
//             />
//             <button
//               type="button"
//               onClick={() => setShowPwd((v) => !v)}
//               aria-label={showPwd ? "Hide password" : "Show password"}
//               className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-white/50 hover:text-white"
//             >
//               {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
//             </button>
//           </div>
//
//           <button
//             disabled={loginBusy}
//             type="submit"
//             className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#DFB775] py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0C] hover:bg-[#F3D59B] disabled:opacity-60"
//           >
//             {loginBusy && <Loader2 className="h-4 w-4 animate-spin" />}
//             Sign In
//           </button>
//
//           <Link
//             href="/"
//             className="mt-4 block text-center text-xs text-white/55 hover:text-[#DFB775]"
//           >
//             ← Back to Website
//           </Link>
//         </form>
//       </div>
//     );
//   }
//
//   return (
//     <div className="safe-pt safe-pb min-h-[100dvh] bg-[#0B0B0C] px-4 py-8 sm:px-6 lg:px-8">
//       <div className="mx-auto max-w-6xl">
//         {/* Top Bar */}
//         <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
//           <div>
//             <Link
//               href="/"
//               className="mb-1.5 inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-[#DFB775]"
//             >
//               <ArrowLeft className="h-3.5 w-3.5" /> Salon Website
//             </Link>
//             <h1 className="font-display text-2xl font-bold text-[#DFB775] sm:text-3xl">
//               Admin Dashboard
//             </h1>
//           </div>
//
//           <div className="flex flex-wrap gap-2">
//             <button
//               type="button"
//               onClick={() => loadAll(true)}
//               disabled={refreshing}
//               className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs text-white/80 hover:border-[#DFB775] disabled:opacity-50"
//             >
//               <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
//               Refresh
//             </button>
//             {tab === "BOOKINGS" && (
//               <button
//                 type="button"
//                 onClick={exportCsv}
//                 className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFB775]/40 px-3.5 py-2 text-xs text-[#DFB775] hover:bg-[#DFB775] hover:text-[#0B0B0C]"
//               >
//                 <Download className="h-3.5 w-3.5" /> CSV
//               </button>
//             )}
//             <button
//               type="button"
//               onClick={handleLogout}
//               className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs text-white/75 hover:border-red-400/50 hover:text-red-300"
//             >
//               <LogOut className="h-3.5 w-3.5" /> Logout
//             </button>
//           </div>
//         </div>
//
//         {/* Status Banner */}
//         {banner && (
//           <div
//             role="status"
//             className={`mt-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm ${
//               banner.kind === "error"
//                 ? "border-red-500/40 bg-red-500/10 text-red-200"
//                 : "border-[#DFB775]/40 bg-[#DFB775]/10 text-[#F3D59B]"
//             }`}
//           >
//             <span>{banner.msg}</span>
//             <button
//               type="button"
//               onClick={() => setBanner(null)}
//               className="cursor-pointer opacity-70 hover:opacity-100"
//             >
//               <X className="h-4 w-4" />
//             </button>
//           </div>
//         )}
//
//         {/* KPI Cards */}
//         <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
//           {[
//             { label: "Total Bookings", value: stats.total },
//             { label: "Pending", value: stats.pending },
//             { label: "Confirmed", value: stats.confirmed },
//             {
//               label: "Est. Revenue",
//               value: `₹${stats.revenue.toLocaleString("en-IN")}`,
//             },
//           ].map((k) => (
//             <div
//               key={k.label}
//               className="rounded-2xl border border-[#DFB775]/20 bg-[#151517] p-4 sm:p-5"
//             >
//               <p className="text-[10px] uppercase tracking-[0.14em] text-white/55 sm:text-[11px]">
//                 {k.label}
//               </p>
//               <p className="font-display mt-1.5 text-xl font-bold text-[#DFB775] sm:mt-2 sm:text-2xl">
//                 {k.value}
//               </p>
//             </div>
//           ))}
//         </div>
//
//         {/* Tab Switcher */}
//         <div className="mt-7 flex gap-2 border-b border-white/10 pb-3">
//           <button
//             type="button"
//             onClick={() => setTab("BOOKINGS")}
//             className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
//               tab === "BOOKINGS"
//                 ? "bg-[#DFB775] text-[#0B0B0C]"
//                 : "border border-white/15 text-white/70 hover:border-[#DFB775]/50"
//             }`}
//           >
//             Bookings ({bookings.length})
//           </button>
//           <button
//             type="button"
//             onClick={() => setTab("SERVICES")}
//             className={`flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
//               tab === "SERVICES"
//                 ? "bg-[#DFB775] text-[#0B0B0C]"
//                 : "border border-white/15 text-white/70 hover:border-[#DFB775]/50"
//             }`}
//           >
//             <Scissors className="h-3.5 w-3.5" /> Services ({services.length})
//           </button>
//         </div>
//
//         {tab === "BOOKINGS" ? (
//           <div className="mt-6">
//             {/* Search & Status Filters */}
//             <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
//               <div className="relative w-full md:max-w-sm">
//                 <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
//                 <input
//                   value={query}
//                   onChange={(e) => setQuery(e.target.value)}
//                   placeholder="Search ref, client, phone, service..."
//                   className="w-full rounded-full border border-white/15 bg-[#151517] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-[#DFB775]"
//                 />
//               </div>
//
//               <div className="flex flex-wrap gap-1.5">
//                 {["ALL", ...BOOKING_STATUSES].map((st) => (
//                   <button
//                     key={st}
//                     type="button"
//                     onClick={() => setStatusFilter(st)}
//                     className={`cursor-pointer rounded-full border px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] transition ${
//                       statusFilter === st
//                         ? "border-[#DFB775] bg-[#DFB775]/20 text-[#DFB775]"
//                         : "border-white/10 text-white/60 hover:border-white/30"
//                     }`}
//                   >
//                     {st}
//                   </button>
//                 ))}
//               </div>
//             </div>
//
//             {/* Mobile Booking Cards */}
//             <div className="mt-5 space-y-3 md:hidden">
//               {filteredBookings.map((b) => (
//                 <div
//                   key={b.id}
//                   className="rounded-2xl border border-white/10 bg-[#151517] p-4"
//                 >
//                   <div className="flex items-start justify-between gap-2">
//                     <div>
//                       <p className="font-mono text-xs font-semibold text-[#DFB775]">
//                         {b.refCode}
//                       </p>
//                       <p className="mt-0.5 font-semibold text-white">{b.clientName}</p>
//                       <p className="text-xs text-white/55">{b.phone}</p>
//                     </div>
//                     <span className="font-display text-lg font-bold text-[#DFB775]">
//                       ₹{b.priceInr.toLocaleString("en-IN")}
//                     </span>
//                   </div>
//
//                   <p className="mt-3 text-sm text-white/85">{b.service.nameEn}</p>
//                   <p className="text-xs text-white/55">
//                     {b.date} · {b.timeSlot}
//                   </p>
//                   {b.stylistNote && (
//                     <p className="mt-2 rounded-lg bg-[#0B0B0C]/60 px-3 py-2 text-xs text-white/65">
//                       Note: {b.stylistNote}
//                     </p>
//                   )}
//
//                   <div className="mt-4 flex items-center justify-between gap-2">
//                     <select
//                       disabled={busyId === b.id}
//                       value={b.status}
//                       onChange={(e) => handleStatusChange(b.id, e.target.value)}
//                       className="flex-1 rounded-lg border border-white/15 bg-[#0B0B0C] px-2.5 py-2 text-xs text-white"
//                     >
//                       {BOOKING_STATUSES.map((st) => (
//                         <option key={st} value={st}>
//                           {st}
//                         </option>
//                       ))}
//                     </select>
//                     <a
//                       href={buildWhatsAppLink(b)}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       aria-label="WhatsApp client"
//                       className="rounded-lg border border-[#DFB775]/40 p-2 text-[#DFB775]"
//                     >
//                       <MessageCircle className="h-4 w-4" />
//                     </a>
//                     <button
//                       type="button"
//                       disabled={busyId === b.id}
//                       onClick={() => handleDeleteBooking(b.id, b.refCode)}
//                       aria-label="Delete booking"
//                       className="cursor-pointer rounded-lg border border-white/15 p-2 text-white/55 hover:border-red-400/50 hover:text-red-300"
//                     >
//                       <Trash2 className="h-4 w-4" />
//                     </button>
//                   </div>
//                 </div>
//               ))}
//               {filteredBookings.length === 0 && (
//                 <p className="rounded-2xl border border-white/10 bg-[#151517] p-8 text-center text-sm text-white/50">
//                   No bookings match your filters.
//                 </p>
//               )}
//             </div>
//
//             {/* Desktop Bookings Table */}
//             <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-white/10 bg-[#151517] md:block">
//               <table className="w-full min-w-[780px] text-left text-sm">
//                 <thead className="border-b border-white/10 text-[11px] uppercase tracking-[0.16em] text-white/50">
//                   <tr>
//                     <th className="p-4">Ref</th>
//                     <th className="p-4">Client</th>
//                     <th className="p-4">Service</th>
//                     <th className="p-4">Slot</th>
//                     <th className="p-4">Price</th>
//                     <th className="p-4">Status</th>
//                     <th className="p-4 text-right">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredBookings.map((b) => (
//                     <tr key={b.id} className="border-b border-white/5 last:border-b-0">
//                       <td className="p-4 font-mono text-xs text-[#DFB775]">
//                         {b.refCode}
//                       </td>
//                       <td className="p-4">
//                         <p className="font-semibold text-white">{b.clientName}</p>
//                         <p className="text-xs text-white/50">{b.phone}</p>
//                       </td>
//                       <td className="p-4">
//                         <p className="text-white/85">{b.service.nameEn}</p>
//                         {b.stylistNote && (
//                           <p className="mt-0.5 max-w-xs truncate text-xs text-white/45">
//                             {b.stylistNote}
//                           </p>
//                         )}
//                       </td>
//                       <td className="p-4 text-xs text-white/75">
//                         {b.date} · {b.timeSlot}
//                       </td>
//                       <td className="p-4 font-semibold text-[#DFB775]">
//                         ₹{b.priceInr.toLocaleString("en-IN")}
//                       </td>
//                       <td className="p-4">
//                         <select
//                           disabled={busyId === b.id}
//                           value={b.status}
//                           onChange={(e) => handleStatusChange(b.id, e.target.value)}
//                           className="rounded-lg border border-white/15 bg-[#0B0B0C] px-2.5 py-1.5 text-xs text-white"
//                         >
//                           {BOOKING_STATUSES.map((st) => (
//                             <option key={st} value={st}>
//                               {st}
//                             </option>
//                           ))}
//                         </select>
//                       </td>
//                       <td className="p-4 text-right">
//                         <div className="inline-flex items-center gap-1">
//                           <a
//                             href={buildWhatsAppLink(b)}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             title="WhatsApp client"
//                             className="rounded-lg p-2 text-[#DFB775] hover:bg-[#DFB775]/15"
//                           >
//                             <MessageCircle className="h-4 w-4" />
//                           </a>
//                           <button
//                             type="button"
//                             disabled={busyId === b.id}
//                             onClick={() => handleDeleteBooking(b.id, b.refCode)}
//                             title="Delete booking"
//                             className="cursor-pointer rounded-lg p-2 text-white/45 hover:bg-red-500/15 hover:text-red-300"
//                           >
//                             <Trash2 className="h-4 w-4" />
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//                   {filteredBookings.length === 0 && (
//                     <tr>
//                       <td
//                         colSpan={7}
//                         className="p-10 text-center text-sm text-white/45"
//                       >
//                         No bookings match your filters.
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         ) : (
//           <div className="mt-6">
//             <div className="flex items-center justify-between gap-3">
//               <p className="text-xs text-white/60 sm:text-sm">
//                 Add, edit, or toggle salon services shown on the live website.
//               </p>
//               <button
//                 type="button"
//                 onClick={openCreateService}
//                 className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#DFB775] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0B0B0C] hover:bg-[#F3D59B]"
//               >
//                 <Plus className="h-3.5 w-3.5" /> Add Service
//               </button>
//             </div>
//
//             <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               {services.map((s) => (
//                 <div
//                   key={s.id}
//                   className={`flex flex-col justify-between rounded-2xl border p-5 ${
//                     s.active
//                       ? "border-[#DFB775]/25 bg-[#151517]"
//                       : "border-white/10 bg-[#111113] opacity-70"
//                   }`}
//                 >
//                   <div>
//                     <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.18em]">
//                       <span className="text-[#DFB775]">{s.category}</span>
//                       <span
//                         className={`rounded-full px-2.5 py-0.5 ${
//                           s.active
//                             ? "bg-emerald-500/15 text-emerald-300"
//                             : "bg-white/10 text-white/50"
//                         }`}
//                       >
//                         {s.active ? "LIVE" : "HIDDEN"}
//                       </span>
//                     </div>
//                     <h3 className="font-display mt-3 text-lg font-bold text-white">
//                       {s.nameEn}
//                     </h3>
//                     <p className="text-xs text-white/60">{s.namePa}</p>
//                     <p className="mt-2 text-xs text-white/45">{s.descEn}</p>
//                   </div>
//
//                   <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
//                     <div>
//                       <span className="font-display text-lg font-bold text-[#DFB775]">
//                         ₹{s.priceInr.toLocaleString("en-IN")}
//                       </span>
//                       <span className="ml-2 text-xs text-white/45">
//                         {s.durationMin}m
//                       </span>
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <button
//                         type="button"
//                         disabled={busyId === s.id}
//                         onClick={() => openEditService(s)}
//                         title="Edit service"
//                         className="cursor-pointer rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white"
//                       >
//                         <Edit3 className="h-4 w-4" />
//                       </button>
//                       <button
//                         type="button"
//                         disabled={busyId === s.id}
//                         onClick={() => handleToggleServiceActive(s)}
//                         title={s.active ? "Hide service" : "Show service"}
//                         className="cursor-pointer rounded-lg p-2 text-[#DFB775] hover:bg-[#DFB775]/15"
//                       >
//                         {s.active ? (
//                           <EyeOff className="h-4 w-4" />
//                         ) : (
//                           <Eye className="h-4 w-4" />
//                         )}
//                       </button>
//                       <button
//                         type="button"
//                         disabled={busyId === s.id}
//                         onClick={() => handleDeleteService(s)}
//                         title="Delete service"
//                         className="cursor-pointer rounded-lg p-2 text-white/45 hover:bg-red-500/15 hover:text-red-300"
//                       >
//                         <Trash2 className="h-4 w-4" />
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>
//
//       {/* Add/Edit Service Modal */}
//       {editorOpen && (
//         <div
//           onClick={(e) => {
//             if (e.target === e.currentTarget) setEditorOpen(false);
//           }}
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
//           role="dialog"
//           aria-modal="true"
//         >
//           <form
//             onSubmit={handleSaveService}
//             className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#DFB775]/35 bg-[#0B0B0C] p-6 sm:p-7"
//           >
//             <div className="flex items-center justify-between border-b border-white/10 pb-3">
//               <h2 className="font-display text-xl font-bold text-[#DFB775]">
//                 {editingId ? "Edit Service" : "Add New Service"}
//               </h2>
//               <button
//                 type="button"
//                 onClick={() => setEditorOpen(false)}
//                 className="cursor-pointer rounded-full border border-white/15 p-1.5 text-white/70"
//               >
//                 <X className="h-4 w-4" />
//               </button>
//             </div>
//
//             <div className="mt-4 space-y-3.5 text-sm">
//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                 <div>
//                   <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/60">
//                     Category
//                   </label>
//                   <select
//                     value={form.category}
//                     onChange={(e) => setForm({ ...form, category: e.target.value })}
//                     className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-2.5 text-white outline-none focus:border-[#DFB775]"
//                   >
//                     {SERVICE_CATEGORIES.map((c) => (
//                       <option key={c} value={c}>
//                         {c}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 <div>
//                   <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/60">
//                     Sort Order
//                   </label>
//                   <input
//                     type="number"
//                     min={0}
//                     max={999}
//                     value={form.sortOrder}
//                     onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
//                     className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-2.5 text-white outline-none focus:border-[#DFB775]"
//                   />
//                 </div>
//               </div>
//
//               <div>
//                 <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/60">
//                   Service Name (English)
//                 </label>
//                 <input
//                   required
//                   value={form.nameEn}
//                   onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
//                   className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-2.5 text-white outline-none focus:border-[#DFB775]"
//                 />
//               </div>
//
//               <div>
//                 <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/60">
//                   Service Name (ਪੰਜਾਬੀ)
//                 </label>
//                 <input
//                   required
//                   value={form.namePa}
//                   onChange={(e) => setForm({ ...form, namePa: e.target.value })}
//                   className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-2.5 text-white outline-none focus:border-[#DFB775]"
//                 />
//               </div>
//
//               <div>
//                 <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/60">
//                   Description (English)
//                 </label>
//                 <textarea
//                   required
//                   rows={2}
//                   value={form.descEn}
//                   onChange={(e) => setForm({ ...form, descEn: e.target.value })}
//                   className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-2.5 text-white outline-none focus:border-[#DFB775]"
//                 />
//               </div>
//
//               <div>
//                 <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/60">
//                   Description (ਪੰਜਾਬੀ)
//                 </label>
//                 <textarea
//                   required
//                   rows={2}
//                   value={form.descPa}
//                   onChange={(e) => setForm({ ...form, descPa: e.target.value })}
//                   className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-2.5 text-white outline-none focus:border-[#DFB775]"
//                 />
//               </div>
//
//               <div className="grid grid-cols-2 gap-3">
//                 <div>
//                   <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/60">
//                     Price (₹ INR)
//                   </label>
//                   <input
//                     required
//                     type="number"
//                     min={50}
//                     max={500000}
//                     value={form.priceInr}
//                     onChange={(e) => setForm({ ...form, priceInr: e.target.value })}
//                     className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-2.5 text-white outline-none focus:border-[#DFB775]"
//                   />
//                 </div>
//                 <div>
//                   <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/60">
//                     Duration (Minutes)
//                   </label>
//                   <input
//                     required
//                     type="number"
//                     min={10}
//                     max={600}
//                     value={form.durationMin}
//                     onChange={(e) => setForm({ ...form, durationMin: e.target.value })}
//                     className="w-full rounded-xl border border-white/15 bg-[#151517] px-3 py-2.5 text-white outline-none focus:border-[#DFB775]"
//                   />
//                 </div>
//               </div>
//
//               <div className="flex flex-wrap gap-5 pt-1 text-xs text-white/80">
//                 <label className="flex cursor-pointer items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={form.active}
//                     onChange={(e) => setForm({ ...form, active: e.target.checked })}
//                     className="accent-[#DFB775]"
//                   />
//                   Visible on website
//                 </label>
//                 <label className="flex cursor-pointer items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={form.featured}
//                     onChange={(e) => setForm({ ...form, featured: e.target.checked })}
//                     className="accent-[#DFB775]"
//                   />
//                   Featured
//                 </label>
//               </div>
//             </div>
//
//             <div className="mt-6 flex gap-3">
//               <button
//                 type="button"
//                 onClick={() => setEditorOpen(false)}
//                 className="flex-1 cursor-pointer rounded-full border border-white/20 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/80"
//               >
//                 Cancel
//               </button>
//               <button
//                 disabled={savingService}
//                 type="submit"
//                 className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#DFB775] py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0C] disabled:opacity-60"
//               >
//                 {savingService && <Loader2 className="h-4 w-4 animate-spin" />}
//                 {editingId ? "Save Changes" : "Create Service"}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// }
