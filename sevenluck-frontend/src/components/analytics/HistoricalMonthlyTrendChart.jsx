import { useMemo } from "react";
import { LineChart as LineChartIcon, TrendingUp } from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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

/** Amber primer design system (berbeda dari amber palet grafik #F59E0B). */
const AMBER_ACCENT = "#D97706";

const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "short",
  year: "numeric",
});
const countFormatter = new Intl.NumberFormat("id-ID");
const compactFormatter = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatMonth(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(value || ""));
  if (!match) return String(value || "—");
  return monthFormatter.format(new Date(Number(match[1]), Number(match[2]) - 1, 1));
}

function HistoricalMonthlyTooltip({ active, payload, label }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;
  const row = payload[0]?.payload ?? {};

  return (
    <div className="min-w-52 rounded-lg border border-neutral-200 bg-white p-3 shadow-sm">
      <p className="text-xs font-semibold text-neutral-700">{formatMonth(label)}</p>
      <dl className="mt-2 space-y-1.5">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-xs text-neutral-500">Jumlah Pesanan</dt>
          <dd className="font-mono-num text-xs font-semibold text-neutral-900">
            {countFormatter.format(toNumber(row.order_count))}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-xs text-neutral-500">Total Kuantitas (pcs)</dt>
          <dd className="font-mono-num text-xs font-semibold text-neutral-900">
            {countFormatter.format(toNumber(row.total_quantity))}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-neutral-100 pt-1.5">
          <dt className="text-xs text-neutral-500">Nominal Tercatat</dt>
          <dd className="font-mono-num text-xs font-semibold text-amber-700">
            {formatRupiah(toNumber(row.recorded_revenue))}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-xs text-neutral-500">Nominal Tervalidasi</dt>
          <dd className="font-mono-num text-xs font-semibold text-emerald-600">
            {formatRupiah(toNumber(row.verified_revenue))}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="space-y-3" aria-label="Memuat tren historis bulanan">
      <Skeleton className="h-[320px] w-full rounded-lg" />
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}

export function HistoricalMonthlyTrendChart({
  data = [],
  isLoading = false,
  isError = false,
  isRetrying = false,
  onRetry,
  className,
}) {
  const series = useMemo(
    () =>
      (Array.isArray(data) ? data : []).map((point) => ({
        period: String(point?.period ?? "—"),
        order_count: toNumber(point?.order_count),
        total_quantity: toNumber(point?.total_quantity),
        recorded_revenue: toNumber(point?.recorded_revenue),
        verified_order_count: toNumber(point?.verified_order_count),
        verified_revenue: toNumber(point?.verified_revenue),
      })),
    [data],
  );

  const hasData = series.length > 0;

  return (
    <Card
      className={cn(
        "h-full min-w-0 gap-0 border-neutral-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <CardHeader className="border-b border-neutral-200/80 px-4 py-4 sm:px-5">
        <CardTitle className="text-base text-neutral-900">
          Tren Pesanan &amp; Kuantitas Bulanan
        </CardTitle>
        <CardDescription className="mt-1 text-neutral-500">
          Seluruh transaksi historis dikelompokkan per bulan sumber.
        </CardDescription>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: CHART_COLORS.neutral }}
              aria-hidden="true"
            />
            Total Kuantitas (pcs)
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: AMBER_ACCENT }}
              aria-hidden="true"
            />
            Jumlah Pesanan
          </span>
        </div>
      </CardHeader>

      <CardContent className="min-w-0 p-4 sm:p-5">
        {isError ? (
          <ErrorState
            title="Gagal memuat tren historis"
            message="Grafik tren bulanan belum dapat ditampilkan."
            onRetry={onRetry}
            isRetrying={isRetrying}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : isLoading ? (
          <ChartSkeleton />
        ) : !hasData ? (
          <EmptyState
            icon={LineChartIcon}
            title="Belum ada tren bulanan"
            description="Tidak ada baris historis yang dapat dikelompokkan pada periode ini."
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart
              data={series}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />
              <XAxis
                dataKey="period"
                tickFormatter={formatMonth}
                tick={{ fill: "#64748B", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "#E2E8F0" }}
                minTickGap={20}
              />
              <YAxis
                yAxisId="quantity"
                tickFormatter={(value) => compactFormatter.format(value)}
                tick={{ fill: "#64748B", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={52}
              />
              <YAxis
                yAxisId="orders"
                orientation="right"
                tickFormatter={(value) => compactFormatter.format(value)}
                tick={{ fill: "#64748B", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <Tooltip content={<HistoricalMonthlyTooltip />} cursor={{ fill: "#F1F5F9" }} />
              <Bar
                yAxisId="quantity"
                dataKey="total_quantity"
                name="Total Kuantitas (pcs)"
                fill={CHART_COLORS.neutral}
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
              <Line
                yAxisId="orders"
                type="monotone"
                dataKey="order_count"
                name="Jumlah Pesanan"
                stroke={AMBER_ACCENT}
                strokeWidth={2.5}
                dot={{ r: 3, fill: AMBER_ACCENT }}
                activeDot={{ r: 5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default HistoricalMonthlyTrendChart;
