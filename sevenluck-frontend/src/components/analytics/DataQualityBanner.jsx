import {
  AlertTriangle,
  Database,
  Info,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDataQuality } from "@/hooks/useAnalytics";
import { cn } from "@/utils/cn";

const numberFormatter = new Intl.NumberFormat("id-ID");

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

/**
 * Indikator transparansi kualitas data historis (FR-05 bagian E).
 * Membaca langsung useDataQuality agar bisa dipakai ulang di /dashboard dan
 * /analytics. Tidak pernah melempar error ke pohon komponen walau dataset DS
 * belum tersedia.
 *
 * @param {object} props
 * @param {object} [props.params] - filter analytics (start_date/end_date/source/period)
 * @param {"combined"|"operational"|"historical"} [props.source]
 * @param {string} [props.className]
 */
export function DataQualityBanner({ params, source, className }) {
  const { data, isPending, isPlaceholderData, isError, isFetching, refetch } =
    useDataQuality(params);

  if (isError) {
    return (
      <div
        role="status"
        className={cn(
          "flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-xs sm:flex-row sm:items-center sm:justify-between",
          className,
        )}
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <Info
            className="mt-0.5 size-4 shrink-0 text-slate-400"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-medium text-slate-700">
              Informasi kualitas data historis belum dapat dimuat.
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Data operasional tetap ditampilkan. Coba muat ulang informasi
              kualitas data.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 bg-white"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            className={cn("size-4", isFetching && "animate-spin")}
            aria-hidden="true"
          />
          Coba Lagi
        </Button>
      </div>
    );
  }

  if (isPending || isPlaceholderData) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs",
          className,
        )}
        aria-busy="true"
        aria-label="Memuat kualitas data historis"
      >
        <Skeleton className="size-9 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-3.5 w-52 max-w-full" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </div>
      </div>
    );
  }

  const unverified = toNumber(data?.unverified_records_count);
  const totalRecords = toNumber(data?.total_records);
  const verified = toNumber(data?.verified_records_count);

  if (source === "operational") {
    return (
      <div
        role="status"
        className={cn(
          "flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-xs",
          className,
        )}
      >
        <Database
          className="mt-0.5 size-4 shrink-0 text-slate-400"
          aria-hidden="true"
        />
        <p className="min-w-0 leading-relaxed text-slate-500">
          <span className="font-medium text-slate-700">
            Filter operasional aktif.
          </span>{" "}
          Indikator kualitas data historis DS tidak disertakan pada tampilan ini.
        </p>
      </div>
    );
  }

  if (unverified > 0) {
    return (
      <div
        role="status"
        className={cn(
          "flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3.5 shadow-xs",
          className,
        )}
      >
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-white text-amber-600">
          <AlertTriangle className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-relaxed text-amber-900">
            Terdapat {numberFormatter.format(unverified)} data transaksi
            historis yang belum terverifikasi dan dikecualikan dari perhitungan
            omzet.
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-800/80">
            Data dengan nominal kosong, tidak wajar, atau belum dikonfirmasi
            tidak dimasukkan ke omzet tervalidasi. Data operasional tetap
            dihitung secara terpisah.
          </p>
        </div>
      </div>
    );
  }

  if (totalRecords === 0) {
    return (
      <div
        role="status"
        className={cn(
          "flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-xs",
          className,
        )}
      >
        <Database
          className="mt-0.5 size-4 shrink-0 text-slate-400"
          aria-hidden="true"
        />
        <p className="min-w-0 leading-relaxed text-slate-500">
          <span className="font-medium text-slate-700">
            Belum ada data historis pada periode ini.
          </span>{" "}
          Ringkasan operasional tetap ditampilkan tanpa data yang dikecualikan.
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className={cn(
        "inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1.5 text-xs font-medium text-emerald-700",
        className,
      )}
    >
      <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">
        Kualitas data historis terverifikasi
        {verified > 0 ? ` · ${numberFormatter.format(verified)} data tervalidasi` : ""}
      </span>
    </div>
  );
}

export default DataQualityBanner;
