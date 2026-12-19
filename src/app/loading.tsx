export default function Loading() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[#0B0B0C]">
      <div className="h-14 w-14 animate-spin rounded-full border-2 border-[#DFB775]/20 border-t-[#DFB775]" />
      <p className="font-display text-xs tracking-[0.32em] text-[#DFB775]">
        SANDEEP KAMBOJ
      </p>
    </div>
  );
}
