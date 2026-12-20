import { useMemo, useState } from "react";
import { BarChart3, Layers } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

const countFormatter = new Intl.NumberFormat("id-ID");

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

const SERVICE_COLORS = [
  "#171717",
  "#D97706",
  "#10B981",
  "#64748B",
  "#E11D48",
  "#F59E0B",
];

function ServiceTooltip({ active, payload, metric }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;
  const row = payload[0]?.payload ?? {};

  return (
    <div className="min-w-52 rounded-lg border border-neutral-200 bg-white p-3 shadow-sm">
      <p className="truncate text-xs font-semibold text-neutral-700">
        {row.service_type || "Lainnya"}
      </p>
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
      <p className="mt-2 text-[10px] text-neutral-400">
        Metrik yang ditampilkan: {metric === "total_quantity" ? "Total Kuantitas" : "Jumlah Pesanan"}
      </p>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="space-y-3" aria-label="Memuat distribusi jenis layanan">
      <Skeleton className="h-[320px] w-full rounded-lg" />
      <Skeleton className="h-3 w-40 max-w-full" />
    </div>
  );
}

export function HistoricalServiceDistributionChart({
  data = [],
  isLoading = false,
  isError = false,
  isRetrying = false,
  onRetry,
  className,
}) {
  const [metric, setMetric] = useState("order_count");

  const series = useMemo(() => {
    const rows = (Array.isArray(data) ? data : []).map((item) => ({
      service_type: String(item?.service_type || "Lainnya"),
      order_count: toNumber(item?.order_count),
      total_quantity: toNumber(item?.total_quantity),
      recorded_revenue: toNumber(item?.recorded_revenue),
      verified_revenue: toNumber(item?.verified_revenue),
    }));

    return rows.sort((a, b) => b.order_count - a.order_count || a.service_type.localeCompare(b.service_type));
  }, [data]);

  const totalOrders = series.reduce((sum, item) => sum + item.order_count, 0);
  const top = series.slice(0, 5);

  return (
    <Card
      className={cn(
        "h-full min-w-0 gap-0 border-neutral-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <CardHeader className="border-b border-neutral-200/80 px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <CardTitle className="text-base text-neutral-900">
              Distribusi Jenis Layanan
            </CardTitle>
            <CardDescription className="mt-1 text-neutral-500">
              Peringkat layanan historis berdasarkan jumlah pesanan.
            </CardDescription>
          </div>

          <div
            role="group"
            aria-label="Metrik distribusi layanan"
            className="inline-flex w-full shrink-0 items-center rounded-lg border border-neutral-200/80 bg-neutral-50 p-0.5 sm:w-auto"
          >
            <button
              type="button"
              aria-pressed={metric === "order_count"}
              onClick={() => setMetric("order_count")}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 sm:flex-none",
                metric === "order_count"
                  ? "bg-white text-neutral-900 shadow-xs"
                  : "text-neutral-500 hover:text-neutral-700",
              )}
            >
              <Layers className="size-3.5" aria-hidden="true" />
              Jumlah Pesanan
            </button>
            <button
              type="button"
              aria-pressed={metric === "total_quantity"}
              onClick={() => setMetric("total_quantity")}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 sm:flex-none",
                metric === "total_quantity"
                  ? "bg-white text-neutral-900 shadow-xs"
                  : "text-neutral-500 hover:text-neutral-700",
              )}
            >
              <BarChart3 className="size-3.5" aria-hidden="true" />
              Total Kuantitas
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="min-w-0 p-4 sm:p-5">
        {isError ? (
          <ErrorState
            title="Gagal memuat distribusi layanan"
            message="Grafik jenis layanan belum dapat ditampilkan."
            onRetry={onRetry}
            isRetrying={isRetrying}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : isLoading ? (
          <ChartSkeleton />
        ) : series.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="Belum ada data layanan"
            description="Tidak ada kategori layanan historis pada periode ini."
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={series}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 8, bottom: 0 }}
                barCategoryGap="22%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  type="number"
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="service_type"
                  width={120}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) =>
                    String(value).length > 18
                      ? `${String(value).slice(0, 17)}…`
                      : value
                  }
                />
                <Tooltip content={<ServiceTooltip metric={metric} />} cursor={{ fill: "#F1F5F9" }} />
                <Bar dataKey={metric} radius={[0, 6, 6, 0]} maxBarSize={22}>
                  {series.map((item, index) => (
                    <Cell
                      key={item.service_type}
                      fill={SERVICE_COLORS[index % SERVICE_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            <ul className="mt-3 space-y-1.5 border-t border-neutral-100 pt-3">
              {top.map((item) => {
                const percent = totalOrders > 0 ? (item.order_count / totalOrders) * 100 : 0;
                return (
                  <li
                    key={item.service_type}
                    className="flex min-w-0 items-center justify-between gap-3 text-[11px]"
                  >
                    <span className="min-w-0 truncate text-neutral-600">
                      {item.service_type}
                    </span>
                    <span className="font-mono-num shrink-0 text-neutral-500">
                      {countFormatter.format(item.order_count)} pesanan · {percent.toFixed(1)}%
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

export default HistoricalServiceDistributionChart;
