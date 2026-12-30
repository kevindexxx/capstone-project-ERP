import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";

function TableSkeleton() {
  return (
    <div className="w-full space-y-4" aria-label="Memuat data tabel">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-6 w-32 sm:w-48" />
        <Skeleton className="h-9 w-24 rounded-lg sm:w-32" />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-card shadow-sm">
        <div className="hidden grid-cols-4 gap-4 border-b border-slate-200/70 bg-slate-50/70 p-3.5 sm:grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-3.5 w-full" />
          ))}
        </div>
        <div className="divide-y divide-slate-200/70">
          {Array.from({ length: 5 }).map((_, row) => (
            <div
              key={row}
              className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-4 sm:gap-4"
            >
              {Array.from({ length: 4 }).map((__, col) => (
                <Skeleton
                  key={col}
                  className={cn(
                    "h-4 w-full",
                    col === 3 && "max-w-[6rem] rounded-full",
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CardsSkeleton() {
  return (
    <div
      className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      aria-label="Memuat data kartu"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="space-y-3 rounded-xl border border-slate-200/70 bg-card p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="size-6 shrink-0 rounded-full" />
          </div>
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-4/5" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-8 flex-1 rounded-lg" />
            <Skeleton className="h-8 flex-1 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="w-full space-y-6" aria-label="Memuat detail data">
      <div className="space-y-2">
        <Skeleton className="h-7 w-2/3 sm:h-8 sm:w-1/3" />
        <Skeleton className="h-3.5 w-full sm:w-1/2" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 rounded-xl border border-slate-200/70 bg-card p-5 shadow-sm lg:col-span-2">
          <Skeleton className="h-5 w-1/3" />
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full sm:col-span-2" />
            </div>
          ))}
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200/70 bg-card p-5 shadow-sm">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function KpiSkeleton() {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Memuat ringkasan">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="space-y-3 rounded-xl border border-slate-200/70 bg-card p-5 shadow-sm">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="w-full rounded-xl border border-slate-200/70 bg-card p-5 shadow-sm" aria-label="Memuat grafik">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="mt-2 h-3.5 w-72 max-w-full" />
      <Skeleton className="mt-6 h-64 w-full rounded-lg sm:h-80" />
    </div>
  );
}

const PRESETS = {
  table: TableSkeleton,
  cards: CardsSkeleton,
  detail: DetailSkeleton,
  kpi: KpiSkeleton,
  chart: ChartSkeleton,
};

/**
 * Skeleton loader dengan preset: "table", "cards", "detail".
 */
export function LoadingSkeleton({ preset = "table", className }) {
  const Preset = PRESETS[preset] ?? TableSkeleton;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn("animate-pulse", className)}
    >
      <span className="sr-only">Memuat data...</span>
      <Preset />
    </div>
  );
}

export default LoadingSkeleton;
