import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  History,
  PlayCircle,
  RefreshCw,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrderHistory } from "@/hooks/useOrders";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatDateTimeWIB } from "@/utils/formatters";

const NODE_META = {
  Baru: {
    icon: ClipboardList,
    className: "border-blue-200 bg-blue-50 text-blue-600",
  },
  Diproses: {
    icon: PlayCircle,
    className: "border-amber-200 bg-amber-50 text-amber-600",
  },
  Selesai: {
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-600",
  },
};

function TimelineSkeleton() {
  return (
    <div className="space-y-5" aria-label="Memuat riwayat status">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="flex gap-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-2/3" />
            {index === 0 && <Skeleton className="h-10 w-full rounded-lg" />}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Riwayat perubahan status pesanan dalam bentuk vertical timeline.
 * Sumber data: GET /orders/:id/history.
 *
 * @param {string|number} id - ID pesanan
 */
export function OrderStatusTimeline({ id }) {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useOrderHistory(id);

  const entries = Array.isArray(data?.data) ? data.data : [];
  const latestIndex = entries.length - 1;

  return (
    <section
      aria-labelledby="order-history-title"
      className="overflow-hidden rounded-xl border border-slate-200/80 bg-card shadow-sm"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 px-5 py-4">
        <div className="min-w-0">
          <h2
            id="order-history-title"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-900"
          >
            <History
              className="size-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            Riwayat Perubahan Status
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Jejak audit perubahan status pengerjaan pesanan.
          </p>
        </div>
        {entries.length > 0 && (
          <Badge
            variant="outline"
            className="shrink-0 border-slate-200 bg-slate-50 text-[10px] font-medium text-slate-600"
          >
            {entries.length} catatan
          </Badge>
        )}
      </div>

      <div className="px-5 py-5">
        {isLoading ? (
          <TimelineSkeleton />
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-lg border border-rose-200/80 bg-rose-50/60 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-rose-800">
                {parseApiError(error).message}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 shrink-0 border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                className={cn("size-3.5", isFetching && "animate-spin")}
                aria-hidden="true"
              />
              Coba Lagi
            </Button>
          </div>
        ) : entries.length === 0 ? (
          <EmptyState
            icon={History}
            title="Belum ada riwayat perubahan status"
            description="Setiap perubahan status pesanan akan tercatat di sini beserta pengguna, waktu, dan catatannya."
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                <RefreshCw
                  className={cn("size-3.5", isFetching && "animate-spin")}
                  aria-hidden="true"
                />
                Muat Ulang
              </Button>
            }
            className="px-4 py-10"
          />
        ) : (
          <ol className="relative">
            {entries.map((entry, index) => {
              const meta = NODE_META[entry?.new_status] ?? {
                icon: History,
                className: "border-slate-200 bg-slate-50 text-slate-500",
              };
              const Icon = meta.icon;
              const isLatest = index === latestIndex;
              const notes =
                typeof entry?.notes === "string" ? entry.notes.trim() : "";
              const userName =
                typeof entry?.user_name === "string" &&
                entry.user_name.trim()
                  ? entry.user_name.trim()
                  : "Pengguna tidak diketahui";

              return (
                <li
                  key={entry?.id ?? `${entry?.new_status}-${index}`}
                  className={cn(
                    "relative flex gap-3",
                    index < latestIndex && "pb-5",
                  )}
                >
                  <div className="flex flex-col items-center">
                    <span
                      className={cn(
                        "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border",
                        meta.className,
                        isLatest && "ring-4 ring-slate-100",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    {index < latestIndex && (
                      <span
                        aria-hidden="true"
                        className="mt-1 w-px flex-1 bg-slate-200"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pb-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {entry?.old_status ? (
                        <StatusBadge
                          type="work"
                          status={entry.old_status}
                          className="px-2 py-0 text-[10px] leading-5"
                        />
                      ) : (
                        <Badge
                          variant="outline"
                          className="rounded-full border-slate-200 bg-white px-2 py-0 text-[10px] font-medium leading-5 text-slate-500"
                        >
                          Awal
                        </Badge>
                      )}
                      <ArrowRight
                        className="size-3 text-slate-400"
                        aria-hidden="true"
                      />
                      <StatusBadge
                        type="work"
                        status={entry?.new_status}
                        className="px-2 py-0 text-[10px] leading-5"
                      />
                      {isLatest && (
                        <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                          Terbaru
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        {userName}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <time dateTime={entry?.created_at || undefined}>
                        {formatDateTimeWIB(entry?.created_at)}
                      </time>
                    </p>

                    {notes && (
                      <p className="mt-2 whitespace-pre-line break-words rounded-lg border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-xs leading-relaxed text-slate-600">
                        {notes}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

export default OrderStatusTimeline;
