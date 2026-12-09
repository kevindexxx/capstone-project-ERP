import { Loader2 } from "lucide-react";

const LOGO_SRC = `${import.meta.env.BASE_URL}assets/login/logo-sevenluck-apparel.png`;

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
          <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
            <img
              src={LOGO_SRC}
              alt="Logo Sevenluck Apparel"
              className="size-full object-contain p-1.5"
              draggable="false"
            />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-neutral-900">
              Sevenluck
            </p>
            <p className="text-[11px] leading-tight text-neutral-500">
              Apparel ERP
            </p>
          </div>
        </div>

        <div
          className="h-0.5 w-44 overflow-hidden rounded-full bg-neutral-200"
          aria-hidden="true"
        >
          <span className="block h-full w-1/3 animate-pulse rounded-full bg-neutral-950" />
        </div>

        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Loader2 className="size-4 animate-spin text-neutral-700" aria-hidden="true" />
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}

export default SessionLoader;
