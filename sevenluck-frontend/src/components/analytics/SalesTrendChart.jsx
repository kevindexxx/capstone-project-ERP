import { useMemo, useState } from "react";
import { BarChart3, LineChart as LineChartIcon, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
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

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
});
const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "short",
  year: "numeric",
});
const compactNumberFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 1,
});

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatPeriodLabel(value, granularity) {
  if (typeof value !== "string" || !value) return "—";

  if (granularity === "month" && /^\d{4}-\d{2}$/.test(value)) {
    const [year, month] = value.split("-").map(Number);
    return monthFormatter.format(new Date(year, month - 1, 1));
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return shortDateFormatter.format(new Date(year, month - 1, day));
  }

  if (/^\d{4}-W\d{2}$/.test(value)) {
    const [year, week] = value.split("-W");
    return `Mg${week} ${year}`;
  }

  return value;
}

function formatCompactRupiah(value) {
  const amount = toNumber(value);
  const absolute = Math.abs(amount);

  if (absolute >= 1_000_000_000) {
    return `Rp${compactNumberFormatter.format(amount / 1_000_000_000)} M`;
  }
  if (absolute >= 1_000_000) {
    return `Rp${compactNumberFormatter.format(amount / 1_000_000)} jt`;
  }
  if (absolute >= 1_000) {
    return `Rp${compactNumberFormatter.format(amount / 1_000)} rb`;
  }
  return formatRupiah(amount);
}

function buildSeries(trend, source) {
  if (!trend) return [];

  const buckets = new Map();
  const getBucket = (period) => {
    const key = typeof period === "string" && period ? period : "—";
    if (!buckets.has(key)) {
      buckets.set(key, {
        period: key,
        operational: 0,
        historical: 0,
        operationalOrders: 0,
        historicalOrders: 0,
      });
    }
    return buckets.get(key);
  };

  if (source !== "historical") {
    for (const point of trend.operational_sales_trend ?? []) {
      const bucket = getBucket(point?.period);
      bucket.operational += toNumber(point?.verified_revenue);
      bucket.operationalOrders += toNumber(point?.order_count);
    }
  }

  if (source !== "operational") {
    for (const point of trend.historical_sales_trend ?? []) {
      const bucket = getBucket(point?.period);
      bucket.historical += toNumber(point?.verified_revenue);
      bucket.historicalOrders += toNumber(point?.order_count);
    }
  }

  return [...buckets.values()].sort((a, b) =>
    String(a.period).localeCompare(String(b.period)),
  );
}

function SalesTooltip({ active, payload, label, period }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <p className="text-xs font-semibold text-slate-700">
        {formatPeriodLabel(label, period)}
      </p>
      <ul className="mt-2 space-y-1.5">
        {payload.map((item) => {
          const orderKey =
            item.dataKey === "operational"
              ? "operationalOrders"
              : "historicalOrders";
          const orderCount = toNumber(item.payload?.[orderKey]);

          return (
            <li
              key={item.dataKey}
              className="flex items-start justify-between gap-4"
            >
              <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="font-mono-num block text-xs font-semibold text-slate-900">
                  {formatRupiah(item.value)}
                </span>
                {orderCount > 0 && (
                  <span className="font-mono-num block text-[10px] text-slate-400">
                    {orderCount} pesanan
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
      <span
        className="size-2 rounded-full"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}

function ChartSkeleton() {
  return (
    <div className="space-y-4" aria-label="Memuat grafik tren penjualan">
      <Skeleton className="h-[320px] w-full rounded-lg" />
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}

const EMPTY_COPY = {
  combined:
    "Belum ada transaksi operasional maupun historis tervalidasi pada rentang tanggal ini.",
  operational:
    "Belum ada transaksi operasional pada rentang tanggal yang dipilih.",
  historical:
    "Dataset historis DS belum memiliki transaksi tervalidasi pada rentang tanggal ini.",
};

/**
 * Grafik tren penjualan dengan dua seri sumber data yang tetap terpisah.
 * Toggle garis/batang bersifat lokal dan tidak mengubah query.
 *
 * @param {object} props
 * @param {object} [props.data] - hasil normalisasi useSalesTrend
 * @param {"day"|"week"|"month"} [props.period]
 * @param {"combined"|"operational"|"historical"} [props.source]
 * @param {boolean} [props.isLoading]
 * @param {boolean} [props.isError]
 * @param {boolean} [props.isRetrying]
 * @param {() => void} [props.onRetry]
 * @param {string} [props.className]
 */
export function SalesTrendChart({
  data,
  period = "month",
  source = "combined",
  isLoading = false,
  isError = false,
  isRetrying = false,
  onRetry,
  className,
}) {
  const [chartType, setChartType] = useState("line");

  const includeOperational = source !== "historical";
  const includeHistorical = source !== "operational";

  const series = useMemo(() => buildSeries(data, source), [data, source]);
  const hasData = series.some(
    (point) =>
      (includeOperational &&
        (point.operational > 0 || point.operationalOrders > 0)) ||
      (includeHistorical &&
        (point.historical > 0 || point.historicalOrders > 0)),
  );
  const showDots = series.length > 0 && series.length <= 7;

  const tooltipCursor =
    chartType === "line"
      ? { stroke: "#CBD5E1", strokeDasharray: "4 4" }
      : { fill: "#F1F5F9" };

  return (
    <Card
      className={cn(
        "h-full gap-0 border-slate-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <CardHeader className="border-b border-slate-200/80 px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <CardTitle className="text-base text-slate-900">
              Sales Trend
            </CardTitle>
            <CardDescription className="mt-1 text-slate-500">
              Nilai pesanan operasional dibanding historis tervalidasi.
            </CardDescription>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {includeOperational && (
                <LegendDot
                  color={CHART_COLORS.indigo}
                  label="Operasional ERP"
                />
              )}
              {includeHistorical && (
                <LegendDot
                  color={CHART_COLORS.emerald}
                  label="Historis Tervalidasi"
                />
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label="Jenis grafik tren penjualan"
            className="inline-flex w-full shrink-0 items-center rounded-lg border border-slate-200/80 bg-slate-50 p-0.5 sm:w-auto"
          >
            <button
              type="button"
              aria-pressed={chartType === "line"}
              onClick={() => setChartType("line")}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 sm:flex-none",
                chartType === "line"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              <LineChartIcon className="size-3.5" aria-hidden="true" />
              Garis
            </button>
            <button
              type="button"
              aria-pressed={chartType === "bar"}
              onClick={() => setChartType("bar")}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 sm:flex-none",
                chartType === "bar"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              <BarChart3 className="size-3.5" aria-hidden="true" />
              Batang
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5">
        {isError ? (
          <ErrorState
            title="Gagal memuat tren"
            message="Grafik penjualan belum dapat ditampilkan."
            onRetry={onRetry}
            isRetrying={isRetrying}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : isLoading ? (
          <ChartSkeleton />
        ) : !hasData ? (
          <EmptyState
            icon={TrendingUp}
            title="Belum ada data tren"
            description={EMPTY_COPY[source] ?? EMPTY_COPY.combined}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            {chartType === "bar" ? (
              <BarChart
                data={series}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="period"
                  tickFormatter={(value) => formatPeriodLabel(value, period)}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                  minTickGap={24}
                />
                <YAxis
                  tickFormatter={formatCompactRupiah}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={72}
                />
                <Tooltip
                  content={<SalesTooltip period={period} />}
                  cursor={tooltipCursor}
                />
                {includeOperational && (
                  <Bar
                    dataKey="operational"
                    name="Operasional ERP"
                    fill={CHART_COLORS.indigo}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                )}
                {includeHistorical && (
                  <Bar
                    dataKey="historical"
                    name="Historis Tervalidasi"
                    fill={CHART_COLORS.emerald}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                )}
              </BarChart>
            ) : (
              <RechartsLineChart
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
                  tickFormatter={(value) => formatPeriodLabel(value, period)}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                  minTickGap={24}
                />
                <YAxis
                  tickFormatter={formatCompactRupiah}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={72}
                />
                <Tooltip
                  content={<SalesTooltip period={period} />}
                  cursor={tooltipCursor}
                />
                {includeOperational && (
                  <Line
                    type="monotone"
                    dataKey="operational"
                    name="Operasional ERP"
                    stroke={CHART_COLORS.indigo}
                    strokeWidth={2.25}
                    dot={showDots ? { r: 3 } : false}
                    activeDot={{ r: 4 }}
                  />
                )}
                {includeHistorical && (
                  <Line
                    type="monotone"
                    dataKey="historical"
                    name="Historis Tervalidasi"
                    stroke={CHART_COLORS.emerald}
                    strokeWidth={2.25}
                    dot={showDots ? { r: 3 } : false}
                    activeDot={{ r: 4 }}
                  />
                )}
              </RechartsLineChart>
            )}
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default SalesTrendChart;
