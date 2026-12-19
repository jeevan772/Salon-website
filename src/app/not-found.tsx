import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#0B0B0C] px-6 text-center">
      <p className="font-display text-6xl font-bold gold-gradient-text">404</p>
      <h1 className="font-display mt-3 text-2xl font-bold text-white">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-white/60">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-[#DFB775] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0C] hover:bg-[#F3D59B]"
      >
        Back to SANDEEP KAMBOJ
      </Link>
    </div>
  );
}
