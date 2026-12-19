"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#0B0B0C] px-6 text-center">
      <div className="max-w-md rounded-3xl border border-[#DFB775]/30 bg-[#151517] p-8">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-[#DFB775]">
          SANDEEP KAMBOJ
        </p>
        <h1 className="font-display mt-3 text-2xl font-bold text-white">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Please refresh the view or return to the homepage.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={reset}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-[#DFB775] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0C] hover:bg-[#F3D59B]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 hover:border-[#DFB775]"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
