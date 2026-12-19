"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Images,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Scissors,
  Search,
  Settings,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { ImageLinkField } from "@/components/admin/ImageLinkField";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { IMAGE_POSITIONS, normalizeImageUrl } from "@/lib/content-schema";
import type {
  ImagePosition,
  Lang,
  LookCardItem,
  SalonContent,
  SalonInfo,
  ServiceItem,
  StorageMeta,
} from "@/lib/types";

type AdminTab = "SERVICES" | "SANDEEP KAMBOJ" | "INFO";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function emptyServiceForm(nextOrder: number): ServiceItem {
  return {
    id: makeId("service"),
    category: "HAIR",
    nameEn: "",
    namePa: "",
    descEn: "",
    descPa: "",
    priceInr: 799,
    durationMin: 45,
    featured: false,
    active: true,
    sortOrder: nextOrder,
    imageUrl: "",
  };
}

function emptyLookForm(nextNum: number): LookCardItem {
  return {
    id: makeId("look"),
    num: String(nextNum).padStart(2, "0"),
    titleEn: "",
    titlePa: "",
    tag: "SIGNATURE",
    imageUrl: "",
    pos: "object-center",
    sortOrder: nextNum,
  };
}

export default function AdminDashboardPage() {
  const [lang, setLang] = useState<Lang>("pa");
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);

  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [content, setContent] = useState<SalonContent | null>(null);
  const [storage, setStorage] = useState<StorageMeta | null>(null);
  const [tab, setTab] = useState<AdminTab>("SERVICES");
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    kind: "ok" | "error";
    msg: string;
    commitUrl?: string;
  } | null>(null);

  const [srvFilter, setSrvFilter] = useState("ALL");
  const [srvSearch, setSrvSearch] = useState("");

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [srvForm, setSrvForm] = useState<ServiceItem>(() => emptyServiceForm(1));

  const [lookModalOpen, setLookModalOpen] = useState(false);
  const [editingLookId, setEditingLookId] = useState<string | null>(null);
  const [lookForm, setLookForm] = useState<LookCardItem>(() => emptyLookForm(1));

  const [infoForm, setInfoForm] = useState<SalonInfo | null>(null);

  const pa = lang === "pa";
  const paRef = useRef(pa);
  paRef.current = pa;

  const flash = useCallback(
    (kind: "ok" | "error", msg: string, commitUrl?: string) => {
      setBanner({ kind, msg, commitUrl });
    },
    []
  );

  const loadContent = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setChecking(true);

      try {
        const res = await fetch("/api/admin/content", { cache: "no-store" });
        if (res.status === 401) {
          setAuthed(false);
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = data.error || "Could not load content.";
          if (isRefresh) flash("error", msg);
          else setLoginError(msg);
          return;
        }
        setContent(data.content);
        setInfoForm(data.content.salon);
        setStorage(data.storage);
        setAuthed(true);
      } catch {
        flash("error", paRef.current ? "ਨੈੱਟਵਰਕ ਐਰਰ ਆਇਆ।" : "Network error while loading data.");
      } finally {
        setChecking(false);
        setRefreshing(false);
      }
    },
    [flash]
  );

  useEffect(() => {
    loadContent(false);
  }, [loadContent]);

  useEffect(() => {
    if (!serviceModalOpen && !lookModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setServiceModalOpen(false);
        setLookModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [serviceModalOpen, lookModalOpen]);

  const persistContent = async (
    nextContent: SalonContent,
    commitMessage: string,
    successMsg: string
  ): Promise<boolean> => {
    setSaving(true);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: nextContent, commitMessage }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthed(false);
        return false;
      }
      if (!res.ok) {
        flash("error", data.error || (pa ? "ਸੇਵ ਨਹੀਂ ਹੋ ਸਕਿਆ।" : "Could not save."));
        return false;
      }
      setContent(data.content);
      setInfoForm(data.content.salon);
      setStorage(data.storage);
      flash("ok", successMsg, data.commitUrl);
      return true;
    } catch {
      flash("error", pa ? "ਇੰਟਰਨੈੱਟ/ਨੈੱਟਵਰਕ ਐਰਰ।" : "Network error while saving.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoginError(data.error || "Login failed.");
        return;
      }
      setPassword("");
      await loadContent(false);
    } catch {
      setLoginError(pa ? "ਨੈੱਟਵਰਕ ਐਰਰ।" : "Network error.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    setAuthed(false);
    setContent(null);
    setInfoForm(null);
    setBanner(null);
  };

  const openAddService = () => {
    const nextOrder =
      (content?.services.reduce((m, s) => Math.max(m, s.sortOrder), 0) ?? 0) + 1;
    setEditingServiceId(null);
    setSrvForm(emptyServiceForm(nextOrder));
    setServiceModalOpen(true);
  };

  const openEditService = (srv: ServiceItem) => {
    setEditingServiceId(srv.id);
    setSrvForm({ ...srv, imageUrl: srv.imageUrl ?? "" });
    setServiceModalOpen(true);
  };

  const submitServiceForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;

    const imgCheck = normalizeImageUrl(srvForm.imageUrl);
    if (!imgCheck.ok) {
      flash("error", imgCheck.error || "Invalid image URL");
      return;
    }

    const nameEn = srvForm.nameEn.trim();
    const namePa = srvForm.namePa.trim() || nameEn;
    const descEn = srvForm.descEn.trim();
    const descPa = srvForm.descPa.trim() || descEn;

    if (nameEn.length < 2 || descEn.length < 2) {
      flash(
        "error",
        pa
          ? "ਕਿਰਪਾ ਕਰਕੇ ਸਰਵਿਸ ਦਾ ਨਾਮ ਅਤੇ ਜਾਣਕਾਰੀ (English) ਜ਼ਰੂਰ ਭਰੋ।"
          : "Please enter service name and description."
      );
      return;
    }

    const cleaned: ServiceItem = {
      ...srvForm,
      nameEn,
      namePa,
      descEn,
      descPa,
      priceInr: Math.max(0, Math.round(Number(srvForm.priceInr) || 0)),
      durationMin: Math.max(5, Math.round(Number(srvForm.durationMin) || 30)),
      sortOrder: Math.max(0, Math.round(Number(srvForm.sortOrder) || 1)),
      imageUrl: imgCheck.value,
    };

    const nextServices = editingServiceId
      ? content.services.map((s) => (s.id === editingServiceId ? cleaned : s))
      : [...content.services, cleaned];

    nextServices.sort((a, b) => a.sortOrder - b.sortOrder);

    const ok = await persistContent(
      { ...content, services: nextServices },
      editingServiceId
        ? `Admin: Update service "${nameEn}"`
        : `Admin: Add service "${nameEn}"`,
      pa
        ? editingServiceId
          ? `"${namePa}" ਅੱਪਡੇਟ ਹੋ ਗਈ!`
          : `"${namePa}" ਨਵੀਂ ਸਰਵਿਸ ਜੁੜ ਗਈ!`
        : editingServiceId
        ? `Updated "${nameEn}"!`
        : `Added "${nameEn}"!`
    );
    if (ok) setServiceModalOpen(false);
  };

  const toggleServiceActive = async (srv: ServiceItem) => {
    if (!content) return;
    const nextServices = content.services.map((s) =>
      s.id === srv.id ? { ...s, active: !s.active } : s
    );
    await persistContent(
      { ...content, services: nextServices },
      `Admin: Toggle visibility for "${srv.nameEn}"`,
      pa
        ? srv.active
          ? `"${srv.namePa}" ਲੁਕਾ ਦਿੱਤੀ ਗਈ।`
          : `"${srv.namePa}" ਮੁੜ ਦਿਖਾਈ ਗਈ।`
        : srv.active
        ? `Hidden "${srv.nameEn}".`
        : `Visible "${srv.nameEn}".`
    );
  };

  const deleteService = async (srv: ServiceItem) => {
    if (!content) return;
    const okConfirm = window.confirm(
      pa
        ? `ਕੀ ਤੁਸੀਂ "${srv.namePa}" ਨੂੰ ਹਮੇਸ਼ਾ ਲਈ ਹਟਾਉਣਾ ਚਾਹੁੰਦੇ ਹੋ?`
        : `Delete "${srv.nameEn}" permanently?`
    );
    if (!okConfirm) return;
    const nextServices = content.services.filter((s) => s.id !== srv.id);
    await persistContent(
      { ...content, services: nextServices },
      `Admin: Delete service "${srv.nameEn}"`,
      pa ? `"${srv.namePa}" ਹਟਾ ਦਿੱਤੀ ਗਈ।` : `Deleted "${srv.nameEn}".`
    );
  };

  const openAddLook = () => {
    const nextNum = (content?.signatureLooks.length ?? 0) + 1;
    setEditingLookId(null);
    setLookForm(emptyLookForm(nextNum));
    setLookModalOpen(true);
  };

  const openEditLook = (look: LookCardItem) => {
    setEditingLookId(look.id);
    setLookForm({ ...look });
    setLookModalOpen(true);
  };

  const submitLookForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;

    const imgCheck = normalizeImageUrl(lookForm.imageUrl);
    if (!imgCheck.ok) {
      flash("error", imgCheck.error || "Invalid image URL");
      return;
    }

    const titleEn = lookForm.titleEn.trim();
    const titlePa = lookForm.titlePa.trim() || titleEn;
    if (titleEn.length < 2) {
      flash(
        "error",
        pa ? "ਕਿਰਪਾ ਕਰਕੇ ਲੁੱਕ ਦਾ ਨਾਮ ਲਿਖੋ।" : "Please enter look title."
      );
      return;
    }

    const cleaned: LookCardItem = {
      ...lookForm,
      titleEn,
      titlePa,
      num: lookForm.num.trim() || "01",
      tag: (lookForm.tag.trim() || "SIGNATURE").toUpperCase(),
      imageUrl: imgCheck.value,
      sortOrder: Math.max(0, Math.round(Number(lookForm.sortOrder) || 1)),
    };

    const nextLooks = editingLookId
      ? content.signatureLooks.map((l) => (l.id === editingLookId ? cleaned : l))
      : [...content.signatureLooks, cleaned];

    nextLooks.sort((a, b) => a.sortOrder - b.sortOrder);

    const ok = await persistContent(
      { ...content, signatureLooks: nextLooks },
      editingLookId
        ? `Admin: Update gallery look "${titleEn}"`
        : `Admin: Add gallery look "${titleEn}"`,
      pa
        ? editingLookId
          ? `"${titlePa}" ਅੱਪਡੇਟ ਹੋ ਗਿਆ!`
          : `"${titlePa}" ਗੈਲਰੀ ਵਿੱਚ ਜੁੜ ਗਿਆ!`
        : editingLookId
        ? `Updated look "${titleEn}"!`
        : `Added look "${titleEn}"!`
    );
    if (ok) setLookModalOpen(false);
  };

  const deleteLook = async (look: LookCardItem) => {
    if (!content) return;
    const okConfirm = window.confirm(
      pa
        ? `ਕੀ ਤੁਸੀਂ "${look.titlePa}" ਕਾਰਡ ਹਟਾਉਣਾ ਚਾਹੁੰਦੇ ਹੋ?`
        : `Delete gallery card "${look.titleEn}"?`
    );
    if (!okConfirm) return;
    const nextLooks = content.signatureLooks.filter((l) => l.id !== look.id);
    await persistContent(
      { ...content, signatureLooks: nextLooks },
      `Admin: Delete gallery look "${look.titleEn}"`,
      pa ? "ਗੈਲਰੀ ਕਾਰਡ ਹਟਾਇਆ ਗਿਆ।" : "Gallery card deleted."
    );
  };

  const submitInfoForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content || !infoForm) return;

    for (const [label, url] of [
      ["Studio Photo", infoForm.studioImageUrl],
      ["Before Photo", infoForm.beforeImageUrl],
      ["After Photo", infoForm.afterImageUrl],
    ]) {
      const check = normalizeImageUrl(url);
      if (!check.ok) {
        flash("error", `${label}: ${check.error}`);
        return;
      }
    }

    const cleanedSalon: SalonInfo = {
      ...infoForm,
      studioImageUrl: normalizeImageUrl(infoForm.studioImageUrl).value,
      beforeImageUrl: normalizeImageUrl(infoForm.beforeImageUrl).value,
      afterImageUrl: normalizeImageUrl(infoForm.afterImageUrl).value,
    };

    await persistContent(
      { ...content, salon: cleanedSalon },
      "Admin: Update salon info, contact & photos",
      pa
        ? "ਸੈਲੂਨ ਦੀ ਜਾਣਕਾਰੀ ਅਤੇ ਫੋਟੋਆਂ ਸੇਵ ਹੋ ਗਈਆਂ!"
        : "Salon information & photos saved!"
    );
  };

  const filteredServices = useMemo(() => {
    if (!content) return [];
    const q = srvSearch.trim().toLowerCase();
    return content.services
      .filter((s) => (srvFilter === "ALL" ? true : s.category === srvFilter))
      .filter((s) =>
        q
          ? s.nameEn.toLowerCase().includes(q) ||
            s.namePa.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [content, srvFilter, srvSearch]);

  if (checking) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#09090a]">
        <Loader2 className="h-8 w-8 animate-spin text-[#DFB775]" />
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center bg-[#09090a] px-4 py-12">
        <button
          type="button"
          onClick={() => setLang((p) => (p === "pa" ? "en" : "pa"))}
          className="absolute right-4 top-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-white/85 hover:border-[#DFB775]"
        >
          <Globe className="h-3.5 w-3.5 text-[#DFB775]" />
          {pa ? "EN" : "ਪੰਜਾਬੀ"}
        </button>

        <div className="luxury-card w-full max-w-sm rounded-3xl border border-[#DFB775]/35 p-6 sm:p-8">
          <div className="flex items-center justify-center gap-2">
            <Lock className="h-4 w-4 shrink-0 text-[#DFB775] sm:h-5 sm:w-5" />
            <h1 className="font-display whitespace-nowrap text-base font-bold tracking-[0.12em] text-white min-[380px]:text-lg sm:text-xl sm:tracking-[0.16em]">
              SANDEEP KAMBOJ ADMIN
            </h1>
          </div>
          <p className="mt-2 text-center text-xs text-white/60">
            {pa
              ? "ਫੋਟੋ ਲਿੰਕ, ਰੇਟ ਅਤੇ ਸੈਲੂਨ ਜਾਣਕਾਰੀ ਬਦਲਣ ਲਈ ਲਾਗਇਨ ਕਰੋ"
              : "Sign in to manage photos, prices & salon info"}
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {loginError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </p>
            )}

            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                required
                autoFocus
                placeholder={pa ? "ਐਡਮਿਨ ਪਾਸਵਰਡ" : "Admin Password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-4 py-3 pr-11 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#DFB775]"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label={showPwd ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-white/50 hover:text-[#DFB775]"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loggingIn || !password}
              className={`gold-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3 text-xs font-bold disabled:opacity-60 ${
                pa ? "tracking-normal text-sm" : "uppercase tracking-[0.2em]"
              }`}
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              {pa ? "ਲਾਗਇਨ ਕਰੋ" : "SIGN IN"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-white/60 transition hover:text-[#DFB775]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {pa ? "ਵੈਬਸਾਈਟ 'ਤੇ ਵਾਪਸ ਜਾਓ" : "Back to Website"}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const activeCount = content?.services.filter((s) => s.active).length ?? 0;
  const totalServices = content?.services.length ?? 0;
  const looksCount = content?.signatureLooks.length ?? 0;

  return (
    <div className="safe-pb min-h-[100dvh] bg-[#09090a] text-[#f5f2eb]">
      <header className="safe-pt sticky top-0 z-30 border-b border-[#DFB775]/20 bg-[#0b0b0c]/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              aria-label="Back to website"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-[#DFB775] hover:text-[#DFB775]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display truncate text-sm font-bold tracking-[0.16em] text-[#DFB775] sm:text-base">
                {content?.salon.name || "SANDEEP KAMBOJ"} · ADMIN
              </h1>
              <p className="text-[10px] text-white/50">
                {pa
                  ? "ਫੋਟੋ ਲਿੰਕ, ਰੇਟ ਅਤੇ ਜਾਣਕਾਰੀ ਮੈਨੇਜਰ (Zero DB)"
                  : "Photos, Rates & Salon Info Manager (Zero DB)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((p) => (p === "pa" ? "en" : "pa"))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white/85 hover:border-[#DFB775]"
            >
              <Globe className="h-3.5 w-3.5 text-[#DFB775]" />
              {pa ? "EN" : "ਪੰ"}
            </button>
            <button
              type="button"
              onClick={() => loadContent(true)}
              disabled={refreshing}
              aria-label="Refresh"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 hover:border-[#DFB775]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-400/35 px-3 py-1.5 text-[11px] font-semibold text-red-200 hover:bg-red-500/15"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{pa ? "ਲਾਗਆਊਟ" : "Logout"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {storage?.mode === "unconfigured" && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-400/45 bg-amber-500/12 p-4 text-xs leading-relaxed text-amber-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <p className="font-bold text-amber-200">
                {pa
                  ? "ਸਥਾਈ ਸੇਵ ਕਰਨ ਲਈ Vercel ਵਿੱਚ 1 ਫ੍ਰੀ ਵੇਰੀਏਬਲ (GITHUB_TOKEN) ਜੋੜਨਾ ਬਾਕੀ ਹੈ:"
                  : "One free setup step needed to save live from Vercel (GITHUB_TOKEN):"}
              </p>
              <p className="mt-1 text-amber-100/85">
                {pa
                  ? `GitHub → Settings → Developer settings → Personal access tokens (Fine-grained) ਵਿੱਚ ਸਿਰਫ਼ "${storage.repo}" ਲਈ Contents: Read & write ਟੋਕਨ ਬਣਾਓ ਅਤੇ Vercel → Settings → Environment Variables ਵਿੱਚ GITHUB_TOKEN ਨਾਮ ਨਾਲ ਸੇਵ ਕਰਕੇ Redeploy ਕਰੋ।`
                  : `Create a free GitHub Fine-grained token scoped to "${storage.repo}" with Contents: Read & write, add it as GITHUB_TOKEN in Vercel → Settings → Environment Variables, and Redeploy.`}
              </p>
            </div>
          </div>
        )}

        {storage?.mode === "github" && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              {pa
                ? `ਲਾਈਵ GitHub ਸੇਵ ਚਾਲੂ ਹੈ (${storage.repo} · ${storage.branch}) — ਹਰ ਬਦਲਾਅ ਸਭ ਗਾਹਕਾਂ ਨੂੰ ਤੁਰੰਤ ਦਿਖੇਗਾ`
                : `Live GitHub Sync Active (${storage.repo} · ${storage.branch}) — saves go live for all visitors`}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-semibold text-[#F6DCA7] hover:underline"
            >
              {pa ? "ਲਾਈਵ ਸਾਈਟ ਵੇਖੋ" : "View Live Site"}
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        )}

        {storage?.mode === "local" && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#DFB775]/35 bg-[#DFB775]/10 px-4 py-2.5 text-xs text-[#F6DCA7]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DFB775]" />
            {pa
              ? `ਲੋਕਲ ਮੋਡ: ਬਦਲਾਅ ਸਿੱਧਾ ${storage.path} ਫਾਈਲ ਵਿੱਚ ਸੇਵ ਹੋਣਗੇ।`
              : `Local Mode: saves write directly to ${storage.path}.`}
          </div>
        )}

        {banner && (
          <div
            role="status"
            className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
              banner.kind === "ok"
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-100"
                : "border-red-500/45 bg-red-500/15 text-red-100"
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.kind === "ok" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
              )}
              <span>{banner.msg}</span>
            </div>
            <div className="flex items-center gap-3">
              {banner.commitUrl && (
                <a
                  href={banner.commitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold underline"
                >
                  GitHub Commit
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setBanner(null)}
                aria-label="Dismiss"
                className="cursor-pointer opacity-75 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="luxury-card rounded-2xl border border-[#DFB775]/25 p-3.5 text-center sm:p-5">
            <p className="font-display text-xl font-bold gold-gradient-text sm:text-3xl">
              {activeCount}/{totalServices}
            </p>
            <p className="mt-1 text-[10px] text-white/60 sm:text-xs">
              {pa ? "ਚਾਲੂ ਸਰਵਿਸਾਂ" : "Active Services"}
            </p>
          </div>
          <div className="luxury-card rounded-2xl border border-[#DFB775]/25 p-3.5 text-center sm:p-5">
            <p className="font-display text-xl font-bold gold-gradient-text sm:text-3xl">
              {looksCount}
            </p>
            <p className="mt-1 text-[10px] text-white/60 sm:text-xs">
              {pa ? "ਗੈਲਰੀ ਫੋਟੋਆਂ" : "Gallery Sandeep Kamboj"}
            </p>
          </div>
          <div className="luxury-card rounded-2xl border border-[#DFB775]/25 p-3.5 text-center sm:p-5">
            <p className="font-display text-xs font-bold text-[#F6DCA7] sm:text-sm">
              {content?.updatedAt
                ? new Date(content.updatedAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                  })
                : "—"}
            </p>
            <p className="mt-1 text-[10px] text-white/60 sm:text-xs">
              {pa ? "ਆਖ਼ਰੀ ਅੱਪਡੇਟ" : "Last Updated"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("SERVICES")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
              tab === "SERVICES"
                ? "gold-btn border-[#F6DCA7]/80"
                : "border-white/15 bg-[#141315] text-white/75 hover:border-[#DFB775]/60"
            }`}
          >
            <Scissors className="h-3.5 w-3.5" />
            {pa ? "ਸਰਵਿਸਾਂ ਤੇ ਰੇਟ" : "Services & Rates"}
          </button>
          <button
            type="button"
            onClick={() => setTab("SANDEEP KAMBOJ")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
              tab === "SANDEEP KAMBOJ"
                ? "gold-btn border-[#F6DCA7]/80"
                : "border-white/15 bg-[#141315] text-white/75 hover:border-[#DFB775]/60"
            }`}
          >
            <Images className="h-3.5 w-3.5" />
            {pa ? "ਗੈਲਰੀ ਫੋਟੋਆਂ" : "Gallery Sandeep Kamboj"}
          </button>
          <button
            type="button"
            onClick={() => setTab("INFO")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
              tab === "INFO"
                ? "gold-btn border-[#F6DCA7]/80"
                : "border-white/15 bg-[#141315] text-white/75 hover:border-[#DFB775]/60"
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            {pa ? "ਸੈਲੂਨ ਜਾਣਕਾਰੀ" : "Salon Info"}
          </button>
        </div>

        {tab === "SERVICES" && (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  value={srvSearch}
                  onChange={(e) => setSrvSearch(e.target.value)}
                  placeholder={pa ? "ਸਰਵਿਸ ਲੱਭੋ..." : "Search services..."}
                  className="w-full rounded-full border border-white/15 bg-[#141315] py-2 pl-10 pr-4 text-xs text-white placeholder:text-white/35 outline-none focus:border-[#DFB775]"
                />
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={openAddService}
                className="gold-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em]"
              >
                <Plus className="h-4 w-4" />
                {pa ? "ਨਵੀਂ ਸਰਵਿਸ / ਰੇਟ ਜੋੜੋ" : "Add Service / Rate"}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["ALL", ...SERVICE_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSrvFilter(cat)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                    srvFilter === cat
                      ? "border-[#DFB775] bg-[#DFB775]/20 text-[#F6DCA7]"
                      : "border-white/10 bg-[#141315] text-white/60 hover:border-[#DFB775]/40"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredServices.map((srv) => (
                <article
                  key={srv.id}
                  className={`luxury-card flex overflow-hidden rounded-2xl border transition ${
                    srv.active ? "border-[#DFB775]/25" : "border-white/10 opacity-60"
                  }`}
                >
                  <div className="relative w-24 shrink-0 bg-[#0d0d0f] sm:w-28">
                    {srv.imageUrl ? (
                      <img
                        src={srv.imageUrl}
                        alt={srv.nameEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full min-h-[120px] items-center justify-center text-[#DFB775]/50">
                        <Scissors className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 sm:p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                        <span className="text-[#DFB775]">{srv.category}</span>
                        <span className="text-white/30">· #{srv.sortOrder}</span>
                        {srv.featured && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#DFB775]/20 px-1.5 py-0.5 text-[9px] text-[#F6DCA7]">
                            <Star className="h-2.5 w-2.5 fill-[#DFB775]" />
                            Featured
                          </span>
                        )}
                        {!srv.active && (
                          <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] text-white/70">
                            {pa ? "ਲੁਕਾਈ ਹੋਈ" : "Hidden"}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display mt-1 truncate text-sm font-bold text-white sm:text-base">
                        {pa ? srv.namePa : srv.nameEn}
                      </h3>
                      <p className="text-[11px] text-white/55">
                        {pa ? srv.nameEn : srv.namePa}
                      </p>
                      <p className="mt-1.5 flex items-center gap-2 text-xs">
                        <span className="font-display font-bold text-[#F6DCA7]">
                          ₹{srv.priceInr.toLocaleString("en-IN")}
                        </span>
                        <span className="inline-flex items-center gap-1 text-white/55">
                          <Clock className="h-3 w-3" /> {srv.durationMin}m
                        </span>
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => openEditService(srv)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DFB775]/50 px-3 py-1 text-[10px] font-semibold text-[#F6DCA7] hover:bg-[#DFB775]/15"
                      >
                        <Edit3 className="h-3 w-3" />
                        {pa ? "ਬਦਲੋ" : "Edit"}
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => toggleServiceActive(srv)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold text-white/75 hover:border-[#DFB775]/50"
                      >
                        {srv.active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {srv.active ? (pa ? "ਲੁਕਾਓ" : "Hide") : pa ? "ਦਿਖਾਓ" : "Show"}
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => deleteService(srv)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-400/35 px-2.5 py-1 text-[10px] font-semibold text-red-200 hover:bg-red-500/15"
                        aria-label="Delete service"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === "SANDEEP KAMBOJ" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-white/65">
                {pa
                  ? "ਸਾਈਟ 'ਤੇ Signature Sandeep Kamboj ਵਿੱਚ ਸੱਜੇ ਪਾਸੇ ਸਰਕਣ ਵਾਲੀਆਂ ਫੋਟੋਆਂ ਇੱਥੋਂ ਬਦਲੋ ਜਾਂ ਨਵੀਆਂ ਜੋੜੋ।"
                  : "Edit or add photo cards displayed in the scrolling Signature Sandeep Kamboj gallery."}
              </p>
              <button
                type="button"
                disabled={saving}
                onClick={openAddLook}
                className="gold-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em]"
              >
                <Plus className="h-4 w-4" />
                {pa ? "ਨਵੀਂ ਗੈਲਰੀ ਫੋਟੋ ਜੋੜੋ" : "Add Gallery Photo"}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[...(content?.signatureLooks ?? [])]
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map((look) => (
                  <article
                    key={look.id}
                    className="luxury-card overflow-hidden rounded-2xl border border-[#DFB775]/25"
                  >
                    <div className="relative h-48 bg-[#0d0d0f]">
                      {look.imageUrl ? (
                        <img
                          src={look.imageUrl}
                          alt={look.titleEn}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full object-cover ${look.pos}`}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-white/30">
                          <Images className="h-8 w-8" />
                        </div>
                      )}
                      <span className="font-display absolute left-3 top-3 rounded-full border border-[#F6DCA7]/35 bg-[#09090a]/75 px-2.5 py-0.5 text-xs font-bold text-[#F6DCA7]">
                        {look.num}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFB775]">
                        {look.tag}
                      </p>
                      <h3 className="font-display mt-1 text-base font-bold text-white">
                        {pa ? look.titlePa : look.titleEn}
                      </h3>
                      <p className="text-[11px] text-white/55">
                        {pa ? look.titleEn : look.titlePa}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => openEditLook(look)}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#DFB775]/50 py-1.5 text-[11px] font-semibold text-[#F6DCA7] hover:bg-[#DFB775]/15"
                        >
                          <Edit3 className="h-3 w-3" />
                          {pa ? "ਫੋਟੋ / ਨਾਮ ਬਦਲੋ" : "Edit"}
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => deleteLook(look)}
                          className="inline-flex cursor-pointer items-center justify-center rounded-full border border-red-400/35 px-3 py-1.5 text-red-200 hover:bg-red-500/15"
                          aria-label="Delete look"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        )}

        {tab === "INFO" && infoForm && (
          <form onSubmit={submitInfoForm} className="space-y-6">
            <div className="luxury-card space-y-4 rounded-3xl border border-[#DFB775]/25 p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold text-[#F6DCA7]">
                {pa ? "ਮੁੱਢਲੀ ਜਾਣਕਾਰੀ ਤੇ ਸੰਪਰਕ" : "Salon Contact & Details"}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    {pa ? "ਸੈਲੂਨ ਦਾ ਨਾਮ" : "Salon Name"}
                  </label>
                  <input
                    required
                    value={infoForm.name}
                    onChange={(e) => setInfoForm({ ...infoForm, name: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    {pa ? "ਫ਼ੋਨ ਨੰਬਰ (ਦਿਖਾਉਣ ਲਈ)" : "Phone Display"}
                  </label>
                  <input
                    required
                    value={infoForm.phoneDisplay}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, phoneDisplay: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    {pa ? "WhatsApp ਨੰਬਰ (91 ਸਮੇਤ)" : "WhatsApp Number (with 91)"}
                  </label>
                  <input
                    required
                    value={infoForm.whatsappDigits}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, whatsappDigits: e.target.value })
                    }
                    placeholder="919613122420"
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    Address (English)
                  </label>
                  <input
                    required
                    value={infoForm.addressEn}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, addressEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    ਪਤਾ (ਪੰਜਾਬੀ)
                  </label>
                  <input
                    required
                    value={infoForm.addressPa}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, addressPa: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    Hours (English)
                  </label>
                  <input
                    required
                    value={infoForm.hoursEn}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, hoursEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    ਸਮਾਂ (ਪੰਜਾਬੀ)
                  </label>
                  <input
                    required
                    value={infoForm.hoursPa}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, hoursPa: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                  {pa ? "Google Maps ਪਿੰਨ ਲਿੰਕ (ਵਿਕਲਪਿਕ)" : "Google Maps Link (optional)"}
                </label>
                <input
                  value={infoForm.mapsUrl}
                  onChange={(e) => setInfoForm({ ...infoForm, mapsUrl: e.target.value })}
                  placeholder="https://maps.google.com/..."
                  className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#DFB775]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    Tagline (English)
                  </label>
                  <input
                    value={infoForm.taglineEn}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, taglineEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    ਟੈਗਲਾਈਨ (ਪੰਜਾਬੀ)
                  </label>
                  <input
                    value={infoForm.taglinePa}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, taglinePa: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    {pa ? "ਆਫ਼ਰ / ਐਲਾਨ ਬੈਨਰ (English, ਖਾਲੀ = ਬੰਦ)" : "Offer Banner (English, blank = off)"}
                  </label>
                  <input
                    value={infoForm.announcementEn}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, announcementEn: e.target.value })
                    }
                    placeholder="e.g. Festive Offer: 20% Off Bridal Packages"
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    {pa ? "ਆਫ਼ਰ / ਐਲਾਨ ਬੈਨਰ (ਪੰਜਾਬੀ, ਖਾਲੀ = ਬੰਦ)" : "Offer Banner (Punjabi, blank = off)"}
                  </label>
                  <input
                    value={infoForm.announcementPa}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, announcementPa: e.target.value })
                    }
                    placeholder="ਜਿਵੇਂ: ਬ੍ਰਾਈਡਲ ਪੈਕੇਜ 'ਤੇ 20% ਖਾਸ ਛੋਟ"
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>
            </div>

            <div className="luxury-card space-y-4 rounded-3xl border border-[#DFB775]/25 p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold text-[#F6DCA7]">
                {pa ? "ਸਟੂਡੀਓ ਕਾਰਡ ਅਤੇ ਫੋਟੋ" : "Studio Showcase Card & Photo"}
              </h2>

              <ImageLinkField
                id="studio-image-url"
                label={pa ? "ਸਟੂਡੀਓ ਫੋਟੋ ਲਿੰਕ" : "Studio Interior Photo Link"}
                value={infoForm.studioImageUrl}
                onChange={(url) => setInfoForm({ ...infoForm, studioImageUrl: url })}
                lang={lang}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    Studio Title (English)
                  </label>
                  <input
                    value={infoForm.studioTitleEn}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, studioTitleEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    ਸਟੂਡੀਓ ਸਿਰਲੇਖ (ਪੰਜਾਬੀ)
                  </label>
                  <input
                    value={infoForm.studioTitlePa}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, studioTitlePa: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    Studio Description (English)
                  </label>
                  <textarea
                    rows={3}
                    value={infoForm.studioDescEn}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, studioDescEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-white/65">
                    ਸਟੂਡੀਓ ਜਾਣਕਾਰੀ (ਪੰਜਾਬੀ)
                  </label>
                  <textarea
                    rows={3}
                    value={infoForm.studioDescPa}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, studioDescPa: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>
            </div>

            <div className="luxury-card space-y-4 rounded-3xl border border-[#DFB775]/25 p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold text-[#F6DCA7]">
                {pa
                  ? "Before & After ਸਲਾਈਡਰ ਦੀਆਂ ਫੋਟੋਆਂ (ਵਿਕਲਪਿਕ)"
                  : "Before & After Slider Photos (Optional)"}
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <ImageLinkField
                  id="before-image-url"
                  label={pa ? "ਪਹਿਲਾਂ (Before) ਫੋਟੋ ਲਿੰਕ" : "Before Photo Link"}
                  value={infoForm.beforeImageUrl}
                  onChange={(url) => setInfoForm({ ...infoForm, beforeImageUrl: url })}
                  lang={lang}
                />
                <ImageLinkField
                  id="after-image-url"
                  label={pa ? "ਬਾਅਦ (After) ਫੋਟੋ ਲਿੰਕ" : "After Photo Link"}
                  value={infoForm.afterImageUrl}
                  onChange={(url) => setInfoForm({ ...infoForm, afterImageUrl: url })}
                  lang={lang}
                />
              </div>
            </div>

            <div className="luxury-card space-y-4 rounded-3xl border border-[#DFB775]/25 p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold text-[#F6DCA7]">
                {pa ? "ਹਾਈਲਾਈਟ ਸਟੈਟਸ (4 ਬਾਕਸ)" : "Highlight Stats (4 Boxes)"}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {infoForm.statsEn.map((st, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#0d0d0f] p-3"
                  >
                    <input
                      value={st.value}
                      onChange={(e) => {
                        const nextEn = [...infoForm.statsEn];
                        const nextPa = [...infoForm.statsPa];
                        nextEn[idx] = { ...nextEn[idx], value: e.target.value };
                        if (nextPa[idx]) {
                          nextPa[idx] = { ...nextPa[idx], value: e.target.value };
                        }
                        setInfoForm({ ...infoForm, statsEn: nextEn, statsPa: nextPa });
                      }}
                      placeholder="4.9★"
                      className="rounded-lg border border-white/15 bg-[#141315] px-2.5 py-2 text-xs font-bold text-[#F6DCA7] outline-none focus:border-[#DFB775]"
                    />
                    <input
                      value={st.label}
                      onChange={(e) => {
                        const nextEn = [...infoForm.statsEn];
                        nextEn[idx] = { ...nextEn[idx], label: e.target.value };
                        setInfoForm({ ...infoForm, statsEn: nextEn });
                      }}
                      placeholder="Label (EN)"
                      className="rounded-lg border border-white/15 bg-[#141315] px-2.5 py-2 text-xs text-white outline-none focus:border-[#DFB775]"
                    />
                    <input
                      value={infoForm.statsPa[idx]?.label ?? ""}
                      onChange={(e) => {
                        const nextPa = [...infoForm.statsPa];
                        nextPa[idx] = {
                          value: nextPa[idx]?.value ?? st.value,
                          label: e.target.value,
                        };
                        setInfoForm({ ...infoForm, statsPa: nextPa });
                      }}
                      placeholder="ਲੇਬਲ (ਪੰਜਾਬੀ)"
                      className="col-span-2 rounded-lg border border-white/15 bg-[#141315] px-2.5 py-2 text-xs text-white outline-none focus:border-[#DFB775]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="gold-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving
                  ? pa
                    ? "ਸੇਵ ਹੋ ਰਿਹਾ ਹੈ..."
                    : "Saving..."
                  : pa
                  ? "ਸਾਰੀ ਜਾਣਕਾਰੀ ਸੇਵ ਕਰੋ"
                  : "Save Salon Info"}
              </button>
            </div>
          </form>
        )}
      </main>

      {serviceModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="safe-pb max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[#DFB775]/35 bg-[#111012] p-5 sm:rounded-3xl sm:p-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <h3 className="font-display text-lg font-bold text-[#F6DCA7]">
                {editingServiceId
                  ? pa
                    ? "ਸਰਵਿਸ / ਰੇਟ / ਫੋਟੋ ਬਦਲੋ"
                    : "Edit Service"
                  : pa
                  ? "ਨਵੀਂ ਸਰਵਿਸ ਜੋੜੋ"
                  : "Add New Service"}
              </h3>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="cursor-pointer rounded-full border border-white/15 p-1.5 text-white/70 hover:border-[#DFB775]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submitServiceForm} className="mt-5 space-y-4">
              <ImageLinkField
                id="srv-image-url"
                label={pa ? "ਸਰਵਿਸ ਫੋਟੋ ਲਿੰਕ (URL)" : "Service Photo Link (URL)"}
                value={srvForm.imageUrl ?? ""}
                onChange={(url) => setSrvForm({ ...srvForm, imageUrl: url })}
                lang={lang}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    {pa ? "ਕੈਟਾਗਰੀ" : "Category"}
                  </label>
                  <select
                    value={srvForm.category}
                    onChange={(e) => setSrvForm({ ...srvForm, category: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  >
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    {pa ? "ਰੇਟ (₹)" : "Price (₹)"}
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    max={500000}
                    value={srvForm.priceInr}
                    onChange={(e) =>
                      setSrvForm({ ...srvForm, priceInr: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    {pa ? "ਸਮਾਂ (ਮਿੰਟ)" : "Minutes"}
                  </label>
                  <input
                    required
                    type="number"
                    min={5}
                    max={600}
                    value={srvForm.durationMin}
                    onChange={(e) =>
                      setSrvForm({ ...srvForm, durationMin: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    Name (English) *
                  </label>
                  <input
                    required
                    value={srvForm.nameEn}
                    onChange={(e) => setSrvForm({ ...srvForm, nameEn: e.target.value })}
                    placeholder="e.g. Hair Spa Ritual"
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    ਨਾਮ (ਪੰਜਾਬੀ)
                  </label>
                  <input
                    value={srvForm.namePa}
                    onChange={(e) => setSrvForm({ ...srvForm, namePa: e.target.value })}
                    placeholder="ਜਿਵੇਂ: ਹੇਅਰ ਸਪਾ ਟ੍ਰੀਟਮੈਂਟ"
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                  Description (English) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={srvForm.descEn}
                  onChange={(e) => setSrvForm({ ...srvForm, descEn: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                  ਵੇਰਵਾ / ਜਾਣਕਾਰੀ (ਪੰਜਾਬੀ)
                </label>
                <textarea
                  rows={2}
                  value={srvForm.descPa}
                  onChange={(e) => setSrvForm({ ...srvForm, descPa: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-white/80">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={srvForm.featured}
                    onChange={(e) => setSrvForm({ ...srvForm, featured: e.target.checked })}
                    className="h-4 w-4 accent-[#DFB775]"
                  />
                  {pa ? "ਖ਼ਾਸ (Featured)" : "Featured"}
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={srvForm.active}
                    onChange={(e) => setSrvForm({ ...srvForm, active: e.target.checked })}
                    className="h-4 w-4 accent-[#DFB775]"
                  />
                  {pa ? "ਸਾਈਟ 'ਤੇ ਦਿਖਾਓ" : "Visible on site"}
                </label>
                <label className="ml-auto flex items-center gap-2">
                  <span>{pa ? "ਕ੍ਰਮ:" : "Order:"}</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={srvForm.sortOrder}
                    onChange={(e) =>
                      setSrvForm({ ...srvForm, sortOrder: Number(e.target.value) })
                    }
                    className="w-16 rounded-lg border border-white/15 bg-[#0e0e10] px-2 py-1 text-center text-xs text-white"
                  />
                </label>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="flex-1 cursor-pointer rounded-full border border-white/20 py-2.5 text-xs font-semibold text-white/80 hover:border-white/40"
                >
                  {pa ? "ਰੱਦ ਕਰੋ" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="gold-btn flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold uppercase tracking-[0.14em] disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {pa ? "ਸੇਵ ਕਰੋ" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {lookModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="safe-pb max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#DFB775]/35 bg-[#111012] p-5 sm:rounded-3xl sm:p-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <h3 className="font-display text-lg font-bold text-[#F6DCA7]">
                {editingLookId
                  ? pa
                    ? "ਗੈਲਰੀ ਕਾਰਡ ਬਦਲੋ"
                    : "Edit Gallery Look"
                  : pa
                  ? "ਨਵੀਂ ਗੈਲਰੀ ਫੋਟੋ ਜੋੜੋ"
                  : "Add Gallery Look"}
              </h3>
              <button
                type="button"
                onClick={() => setLookModalOpen(false)}
                className="cursor-pointer rounded-full border border-white/15 p-1.5 text-white/70 hover:border-[#DFB775]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submitLookForm} className="mt-5 space-y-4">
              <ImageLinkField
                id="look-image-url"
                label={pa ? "ਗੈਲਰੀ ਫੋਟੋ ਲਿੰਕ (URL)" : "Gallery Photo Link (URL)"}
                value={lookForm.imageUrl}
                onChange={(url) => setLookForm({ ...lookForm, imageUrl: url })}
                lang={lang}
              />

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    {pa ? "ਨੰਬਰ" : "Number"}
                  </label>
                  <input
                    required
                    maxLength={6}
                    value={lookForm.num}
                    onChange={(e) => setLookForm({ ...lookForm, num: e.target.value })}
                    placeholder="06"
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    {pa ? "ਟੈਗ (ਜਿਵੇਂ HAIR / BRIDAL)" : "Tag Badge"}
                  </label>
                  <input
                    required
                    value={lookForm.tag}
                    onChange={(e) => setLookForm({ ...lookForm, tag: e.target.value })}
                    placeholder="BRIDAL STUDIO"
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm uppercase text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    Title (English) *
                  </label>
                  <input
                    required
                    value={lookForm.titleEn}
                    onChange={(e) => setLookForm({ ...lookForm, titleEn: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    ਸਿਰਲੇਖ (ਪੰਜਾਬੀ)
                  </label>
                  <input
                    value={lookForm.titlePa}
                    onChange={(e) => setLookForm({ ...lookForm, titlePa: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    {pa ? "ਫੋਟੋ ਫੋਕਸ" : "Photo Framing"}
                  </label>
                  <select
                    value={lookForm.pos}
                    onChange={(e) =>
                      setLookForm({
                        ...lookForm,
                        pos: e.target.value as ImagePosition,
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3 py-2.5 text-xs text-white outline-none focus:border-[#DFB775]"
                  >
                    {IMAGE_POSITIONS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {pa ? p.labelPa : p.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-white/65">
                    {pa ? "ਕ੍ਰਮ (Order)" : "Sort Order"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={lookForm.sortOrder}
                    onChange={(e) =>
                      setLookForm({ ...lookForm, sortOrder: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0e0e10] px-3 py-2.5 text-sm text-white outline-none focus:border-[#DFB775]"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setLookModalOpen(false)}
                  className="flex-1 cursor-pointer rounded-full border border-white/20 py-2.5 text-xs font-semibold text-white/80 hover:border-white/40"
                >
                  {pa ? "ਰੱਦ ਕਰੋ" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="gold-btn flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold uppercase tracking-[0.14em] disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {pa ? "ਸੇਵ ਕਰੋ" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
