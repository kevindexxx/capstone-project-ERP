import { AlertTriangle, BadgeCheck, Database, ShieldCheck } from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";
import { formatDate, formatRupiah } from "@/utils/formatters";

const countFormatter = new Intl.NumberFormat("id-ID");

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatFlagLabel(flag) {
  return String(flag || "")
    .split(/[_\-\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatRecordDate(value) {
  const text = String(value || "");
  if (!text) return "Tanggal tidak tersedia";
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return text;
  return formatDate(text);
}

function CardSkeleton() {
  return (
    <div className="space-y-5" aria-label="Memuat monitoring kualitas data">
      <div className="space-y-2">
        <Skeleton className="h-3 w-40 max-w-full" />
        <Skeleton className="h-2.5 w-full rounded-full" />
        <Skeleton className="h-3 w-56 max-w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-32 max-w-full" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    </div>
  );
}

/**
 * Monitoring kualitas data historis DS.
 * Memakai payload /analytics/data-quality (bukan ringkasan) agar daftar
 * contoh record dan rincian flag selengkapnya tersedia.
 */
export function DataQualityMonitoringCard({
  quality,
  title = "Data Quality Monitoring",
  description = "Proporsi data tervalidasi, jenis anomali, dan contoh transaksi yang dikecualikan.",
  isLoading = false,
  isError = false,
  isRetrying = false,
  onRetry,
  className,
}) {
  const verified = toNumber(quality?.verified_records_count);
  const unverified = toNumber(quality?.unverified_records_count);
  const totalRecords = toNumber(quality?.total_records);
  const total = totalRecords > 0 ? totalRecords : verified + unverified;
  const verifiedPercent = total > 0 ? (verified / total) * 100 : 0;
  const unverifiedPercent = total > 0 ? (unverified / total) * 100 : 0;

  const breakdown = Array.isArray(quality?.anomaly_breakdown)
    ? quality.anomaly_breakdown
    : [];
  const maxBreakdown = breakdown.reduce(
    (max, item) => Math.max(max, toNumber(item?.count)),
    0,
  );

  const excludedRecords = Array.isArray(quality?.excluded_records)
    ? quality.excluded_records
    : [];

  return (
    <Card
      className={cn(
        "h-full min-w-0 gap-0 border-neutral-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <CardHeader className="border-b border-neutral-200/80 px-4 py-4 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base text-neutral-900">{title}</CardTitle>
            <CardDescription className="mt-1 text-neutral-500">
              {description}
            </CardDescription>
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
        </div>
      </CardHeader>

      <CardContent className="min-w-0 space-y-5 p-4 sm:p-5">
        {isError ? (
          <ErrorState
            title="Gagal memuat kualitas data"
            message="Informasi validasi dan anomali belum dapat ditampilkan."
            onRetry={onRetry}
            isRetrying={isRetrying}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : isLoading ? (
          <CardSkeleton />
        ) : total === 0 && breakdown.length === 0 && excludedRecords.length === 0 ? (
          <EmptyState
            icon={Database}
            title="Belum ada data historis"
            description="Tidak ada baris dataset historis yang dapat dipantau pada periode ini."
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : (
          <>
            <section aria-label="Proporsi validasi data">
              <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-neutral-500">
                    Total record historis
                  </p>
                  <p className="font-mono-num mt-0.5 text-xl font-bold text-neutral-900">
                    {countFormatter.format(total)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-neutral-600">
                    <span
                      className="size-2 rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                    Terverifikasi{" "}
                    <span className="font-mono-num font-semibold text-emerald-700">
                      {countFormatter.format(verified)} ({verifiedPercent.toFixed(1)}%)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-neutral-600">
                    <span
                      className="size-2 rounded-full bg-amber-500"
                      aria-hidden="true"
                    />
                    Anomali{" "}
                    <span className="font-mono-num font-semibold text-amber-700">
                      {countFormatter.format(unverified)} ({unverifiedPercent.toFixed(1)}%)
                    </span>
                  </span>
                </div>
              </div>

              <div
                className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-amber-100"
                role="progressbar"
                aria-label="Proporsi data terverifikasi"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Number(verifiedPercent.toFixed(1))}
              >
                <div
                  className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
                  style={{ width: `${Math.min(verifiedPercent, 100)}%` }}
                />
              </div>

              <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-neutral-500">
                <BadgeCheck
                  className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                Hanya data terverifikasi yang dihitung pada Nominal Lolos
                Validasi Sistem. Nominal Tercatat tetap memuat seluruh baris.
              </p>
            </section>

            <section aria-label="Rincian jenis anomali">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Rincian Jenis Anomali
                </h3>
                <span className="font-mono-num text-[11px] text-neutral-400">
                  {countFormatter.format(breakdown.length)} flag
                </span>
              </div>

              {breakdown.length === 0 ? (
                <p className="mt-2 rounded-lg border border-neutral-200/80 bg-neutral-50/60 px-3 py-2.5 text-xs text-neutral-500">
                  Tidak ada flag anomali yang tercatat.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {breakdown.slice(0, 8).map((item) => {
                    const count = toNumber(item?.count);
                    const width = maxBreakdown > 0 ? (count / maxBreakdown) * 100 : 0;
                    const rawFlag = String(item?.flag ?? "");
                    return (
                      <li key={rawFlag} className="min-w-0">
                        <div className="flex min-w-0 items-baseline justify-between gap-3">
                          <span className="min-w-0 truncate text-xs text-neutral-700">
                            {formatFlagLabel(rawFlag)}
                            <code className="font-mono-num ml-2 text-[10px] text-neutral-400">
                              {rawFlag}
                            </code>
                          </span>
                          <span className="font-mono-num shrink-0 text-xs font-semibold text-amber-700">
                            {countFormatter.format(count)} baris
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className="h-full rounded-full bg-amber-500"
                            style={{ width: `${Math.min(width, 100)}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section aria-label="Contoh transaksi dikecualikan">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Contoh Transaksi Dikecualikan
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-700">
                  <AlertTriangle className="size-3" aria-hidden="true" />
                  {countFormatter.format(unverified)} baris
                </span>
              </div>

              {excludedRecords.length === 0 ? (
                <p className="mt-2 rounded-lg border border-emerald-200/70 bg-emerald-50/60 px-3 py-2.5 text-xs text-emerald-700">
                  Semua baris historis lolos validasi.
                </p>
              ) : (
                <ul className="mt-2 max-h-80 space-y-2 overflow-y-auto pr-1">
                  {excludedRecords.map((record, index) => (
                    <li
                      key={record?.id ?? `${record?.source_reference}-${index}`}
                      className="min-w-0 rounded-lg border border-amber-200/70 bg-amber-50/40 px-3 py-2.5"
                    >
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                        <p className="min-w-0 truncate text-xs font-semibold text-neutral-800">
                          {record?.source_reference || "Tanpa referensi"}
                        </p>
                        <p className="font-mono-num shrink-0 text-[11px] text-neutral-500">
                          {formatRecordDate(record?.transaction_date)}
                        </p>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[11px]">
                        <span className="min-w-0 truncate text-neutral-600">
                          {record?.customer_name || "Pelanggan tidak tercatat"}
                        </span>
                        <span className="font-mono-num shrink-0 font-semibold text-neutral-800">
                          {toNumber(record?.total_amount) > 0
                            ? formatRupiah(toNumber(record.total_amount))
                            : "Nominal kosong"}
                        </span>
                        {record?.raw_flag_data ? (
                          <code className="font-mono-num shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] text-amber-700">
                            {record.raw_flag_data}
                          </code>
                        ) : null}
                      </div>

                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-neutral-500">
                        {record?.anomaly_note || "Alasan pengecualian tidak dicatat."}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default DataQualityMonitoringCard;
