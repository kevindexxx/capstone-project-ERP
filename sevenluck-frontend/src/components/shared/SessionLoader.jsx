import { Loader2 } from "lucide-react";

/**
 * Layar verifikasi sesi penuh layar, dipakai sebelum route memutuskan
 * arah ke dashboard atau /login.
 */
export function SessionLoader({ label = "Memverifikasi sesi Anda..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen w-full max-w-full flex-col items-center justify-center overflow-x-hidden bg-background px-6"
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="flex items-center gap-3 text-left">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 5h8l-8 14h8" />
              <path d="M6.5 9.5h3.8M13.7 14.5h3.8" opacity="0.55" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-slate-900">
              Sevenluck
            </p>
            <p className="text-[11px] leading-tight text-slate-500">
              Apparel ERP
            </p>
          </div>
        </div>

        <div
          className="h-0.5 w-44 overflow-hidden rounded-full bg-indigo-100"
          aria-hidden="true"
        >
          <span className="block h-full w-1/3 animate-pulse rounded-full bg-indigo-600" />
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="size-4 animate-spin text-indigo-600" aria-hidden="true" />
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}

export default SessionLoader;
