import { useMemo } from "react";
import { PieChart as PieChartIcon } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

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
import { CHART_COLORS } from "@/constants/analyticsOptions";
import { cn } from "@/utils/cn";
import { formatRupiah } from "@/utils/formatters";

const countFormatter = new Intl.NumberFormat("id-ID");

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

/** Warna semantik sesuai design system Sevenluck ERP. */
function colorForStatus(status) {
  const normalized = String(status || "").trim().toLowerCase();
  if (normalized === "lunas" || normalized === "paid") return CHART_COLORS.emerald;
  if (normalized === "dp" || normalized === "down payment") return CHART_COLORS.amber;
  if (normalized.includes("belum")) return CHART_COLORS.rose;
  if (normalized.includes("tidak tercatat") || normalized === "") return CHART_COLORS.slate;
  return CHART_COLORS.slate;
}

function PaymentTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;
  const row = payload[0]?.payload ?? {};
  const total = toNumber(row.__total);
  const percent = total > 0 ? (toNumber(row.count) / total) * 100 : 0;

  return (
    <div className="min-w-48 rounded-lg border border-neutral-200 bg-white p-3 shadow-sm">
      <p className="text-xs font-semibold text-neutral-700">{row.status}</p>
      <dl className="mt-2 space-y-1.5">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-xs text-neutral-500">Jumlah transaksi</dt>
          <dd className="font-mono-num text-xs font-semibold text-neutral-900">
            {countFormatter.format(toNumber(row.count))}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-xs text-neutral-500">Persentase</dt>
          <dd className="font-mono-num text-xs font-semibold text-neutral-900">
            {percent.toFixed(1)}%
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-neutral-100 pt-1.5">
          <dt className="text-xs text-neutral-500">Total nominal</dt>
          <dd className="font-mono-num text-xs font-semibold text-neutral-900">
            {formatRupiah(toNumber(row.total_amount))}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="space-y-4" aria-label="Memuat distribusi status pembayaran">
      <Skeleton className="mx-auto size-52 rounded-full" />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Skeleton className="h-8 w-full rounded-lg" />
        <Skeleton className="h-8 w-full rounded-lg" />
        <Skeleton className="h-8 w-full rounded-lg" />
        <Skeleton className="h-8 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function HistoricalPaymentStatusChart({
  data = [],
  title = "Distribusi Status Pembayaran",
  description = "Komposisi status bayar pada seluruh transaksi historis.",
  isLoading = false,
  isError = false,
  isRetrying = false,
  onRetry,
  className,
}) {
  const series = useMemo(() => {
    const rows = (Array.isArray(data) ? data : []).map((item) => ({
      status: String(item?.status || "Tidak Tercatat"),
      count: toNumber(item?.count),
      total_amount: toNumber(item?.total_amount),
    }));

    const total = rows.reduce((sum, item) => sum + item.count, 0);
    return rows.map((item) => ({ ...item, __total: total }));
  }, [data]);

  const total = series[0]?.__total ?? 0;
  const hasData = series.some((item) => item.count > 0);

  return (
    <Card
      className={cn(
        "h-full min-w-0 gap-0 border-neutral-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <CardHeader className="border-b border-neutral-200/80 px-4 py-4 sm:px-5">
        <CardTitle className="text-base text-neutral-900">{title}</CardTitle>
        <CardDescription className="mt-1 text-neutral-500">
          {description}
        </CardDescription>
      </CardHeader>

      <CardContent className="min-w-0 p-4 sm:p-5">
        {isError ? (
          <ErrorState
            title="Gagal memuat status pembayaran"
            message="Distribusi status pembayaran belum dapat ditampilkan."
            onRetry={onRetry}
            isRetrying={isRetrying}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : isLoading ? (
          <ChartSkeleton />
        ) : !hasData ? (
          <EmptyState
            icon={PieChartIcon}
            title="Belum ada status pembayaran"
            description="Tidak ada transaksi historis dengan status pembayaran pada periode ini."
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : (
          <>
            <div className="relative mx-auto h-[260px] w-full max-w-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={series}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius="62%"
                    outerRadius="88%"
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    isAnimationActive={false}
                  >
                    {series.map((item) => (
                      <Cell
                        key={item.status}
                        fill={colorForStatus(item.status)}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PaymentTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[11px] font-medium text-neutral-400">
                  Total Transaksi
                </p>
                <p className="font-mono-num mt-0.5 text-2xl font-bold tracking-tight text-neutral-900">
                  {countFormatter.format(total)}
                </p>
              </div>
            </div>

            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {series.map((item) => {
                const percent = total > 0 ? (item.count / total) * 100 : 0;
                return (
                  <li
                    key={item.status}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-neutral-200/80 bg-neutral-50/60 px-3 py-2"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: colorForStatus(item.status) }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-xs text-neutral-600">
                        {item.status}
                      </span>
                    </span>
                    <span className="font-mono-num shrink-0 text-xs font-semibold text-neutral-800">
                      {countFormatter.format(item.count)}
                      <span className="ml-1 font-normal text-neutral-400">
                        ({percent.toFixed(1)}%)
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default HistoricalPaymentStatusChart;
