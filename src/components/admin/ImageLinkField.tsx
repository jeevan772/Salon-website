"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Image as ImageIcon, Info, X } from "lucide-react";
import { BUILTIN_SALON_IMAGES, normalizeImageUrl } from "@/lib/content-schema";
import type { Lang } from "@/lib/types";

interface ImageLinkFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  lang: Lang;
  placeholder?: string;
}

export function ImageLinkField({
  id,
  label,
  value,
  onChange,
  lang,
  placeholder = "https://... or /images/hair-blowout.jpg",
}: ImageLinkFieldProps) {
  const [imgState, setImgState] = useState<"idle" | "loaded" | "error">("idle");
  const [showHelp, setShowHelp] = useState(false);

  const check = normalizeImageUrl(value);
  const previewSrc = value.trim() && check.ok ? check.value : "";

  useEffect(() => {
    setImgState("idle");
  }, [previewSrc]);

  const applyNormalize = () => {
    if (!value.trim()) return;
    if (check.ok && check.converted) {
      onChange(check.value);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75"
        >
          <ImageIcon className="h-3.5 w-3.5 text-[#DFB775]" aria-hidden="true" />
          <span>{label}</span>
        </label>
        <button
          type="button"
          onClick={() => setShowHelp((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium text-[#DFB775] hover:underline"
        >
          <Info className="h-3 w-3" aria-hidden="true" />
          {lang === "pa" ? "ਲਿੰਕ ਕਿੱਥੋਂ ਲਈਏ?" : "Where to get a link?"}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={applyNormalize}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#DFB775]"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear image link"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/15 text-white/60 transition hover:border-red-400/50 hover:text-red-300"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {!check.ok && value.trim() && (
        <p className="flex items-center gap-1.5 text-[11px] text-red-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {check.error}
        </p>
      )}

      {check.ok && check.converted && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DFB775]/30 bg-[#DFB775]/10 px-2.5 py-1.5 text-[11px] text-[#F6DCA7]">
          <span>
            {lang === "pa"
              ? "Drive/Dropbox ਲਿੰਕ ਆਟੋ-ਕਨਵਰਟ ਹੋ ਜਾਵੇਗਾ"
              : "Share link ready — auto-converts to direct image"}
          </span>
          <button
            type="button"
            onClick={applyNormalize}
            className="cursor-pointer rounded bg-[#DFB775] px-2 py-0.5 text-[10px] font-bold text-[#09090a]"
          >
            {lang === "pa" ? "ਠੀਕ ਕਰੋ" : "Apply"}
          </button>
        </div>
      )}

      {check.ok && check.warning && (
        <p className="text-[11px] text-amber-300">{check.warning}</p>
      )}

      {showHelp && (
        <div className="space-y-1.5 rounded-xl border border-[#DFB775]/25 bg-[#1a1712] p-3 text-[11px] leading-relaxed text-white/75">
          {lang === "pa" ? (
            <>
              <p className="font-semibold text-[#F6DCA7]">ਮੁਫ਼ਤ ਫੋਟੋ ਲਿੰਕ ਬਣਾਉਣ ਦੇ 2 ਸੌਖੇ ਤਰੀਕੇ:</p>
              <p>1. <strong>Google Drive:</strong> ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ → Share → <em>Anyone with the link</em> → ਲਿੰਕ ਕਾਪੀ ਕਰਕੇ ਇੱਥੇ ਪੇਸਟ ਕਰੋ (ਸਿਸਟਮ ਆਪਣੇ-ਆਪ ਠੀਕ ਕਰ ਦੇਵੇਗਾ)।</p>
              <p>2. <strong>ImgBB / Postimages:</strong> ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ → <em>Direct Link</em> (https://...) ਕਾਪੀ ਕਰਕੇ ਪੇਸਟ ਕਰੋ।</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-[#F6DCA7]">2 free ways to get an image link:</p>
              <p>1. <strong>Google Drive:</strong> Upload photo → Share → <em>Anyone with the link</em> → paste the share link here (auto-converts on save).</p>
              <p>2. <strong>ImgBB / Postimages:</strong> Upload photo → copy the <em>Direct Link</em> (https://...) and paste here.</p>
            </>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {BUILTIN_SALON_IMAGES.map((img) => {
          const active = value.trim() === img.url;
          return (
            <button
              key={img.url}
              type="button"
              onClick={() => onChange(img.url)}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                active
                  ? "border-[#DFB775] bg-[#DFB775] text-[#09090a]"
                  : "border-white/15 bg-white/[0.04] text-white/70 hover:border-[#DFB775]/50 hover:text-white"
              }`}
            >
              {img.label}
            </button>
          );
        })}
      </div>

      {previewSrc && (
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d0d0f] p-2.5">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#DFB775]/30 bg-black">
            <img
              key={previewSrc}
              src={previewSrc}
              alt="Preview"
              referrerPolicy="no-referrer"
              onLoad={() => setImgState("loaded")}
              onError={() => setImgState("error")}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 text-[11px]">
            {imgState === "loaded" && (
              <p className="flex items-center gap-1 font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {lang === "pa" ? "ਫੋਟੋ ਸਹੀ ਲੋਡ ਹੋ ਰਹੀ ਹੈ!" : "Photo loaded cleanly!"}
              </p>
            )}
            {imgState === "error" && (
              <p className="flex items-center gap-1 font-medium text-red-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {lang === "pa"
                  ? "ਇਹ ਲਿੰਕ ਲੋਡ ਨਹੀਂ ਹੋਇਆ। Direct URL ਜਾਂ Drive public link ਚੈੱਕ ਕਰੋ।"
                  : "Could not load image. Check the direct URL or sharing setting."}
              </p>
            )}
            {imgState === "idle" && (
              <p className="text-white/55">
                {lang === "pa" ? "ਫੋਟੋ ਪ੍ਰੀਵਿਊ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ..." : "Loading preview..."}
              </p>
            )}
            <p className="mt-0.5 truncate text-[10px] text-white/40">{previewSrc}</p>
          </div>
        </div>
      )}
    </div>
  );
}
