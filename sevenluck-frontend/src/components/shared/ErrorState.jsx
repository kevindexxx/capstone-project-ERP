import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

/**
 * Fallback UI saat fetch API gagal, dengan aksen rose yang lembut.
 * @param {string} [title]
 * @param {string} [message]
 * @param {() => void} onRetry
 * @param {boolean} [isRetrying]
 */
export function ErrorState({
  title = "Gagal memuat data",
  message = "Terjadi kesalahan saat memuat data. Silakan coba lagi.",
  onRetry,
  isRetrying = false,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-xl border border-rose-200/70 bg-rose-50/50 px-6 py-14 text-center shadow-sm",
        className,
      )}
    >
      <div className="mb-5 inline-flex items-center justify-center rounded-2xl border border-rose-200/70 bg-white p-3.5 text-rose-600 shadow-sm">
        <AlertTriangle className="size-6 sm:size-7" aria-hidden="true" />
      </div>

      <h3 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {message}
      </p>

      {onRetry && (
        <div className="mt-6 w-full sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full border-rose-200 bg-white text-rose-700 hover:bg-rose-50 sm:w-auto"
            onClick={onRetry}
            disabled={isRetrying}
          >
            <RotateCcw
              className={cn("size-4", isRetrying && "animate-spin")}
              aria-hidden="true"
            />
            Coba Lagi
          </Button>
        </div>
      )}
    </div>
  );
}

export default ErrorState;
