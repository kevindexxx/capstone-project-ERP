import { useMemo } from "react";
import { BarChart3 } from "lucide-react";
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

const numberFormatter = new Intl.NumberFormat("id-ID");

const STATUS_META = {
  Baru: { label: "Baru", color: CHART_COLORS.amber },
  Diproses: { label: "Diproses", color: CHART_COLORS.slate },
  Selesai: { label: "Selesai", color: CHART_COLORS.emerald },
};

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function StatusTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;
  const row = payload[0]?.payload ?? {};
  const total = toNumber(row.__total);
  const value = toNumber(row.count);
  const percent = total > 0 ? (value / total) * 100 : 0;

  return (
    <div className="min-w-44 rounded-lg border border-neutral-200 bg-white p-3 shadow-sm">
      <p className="text-xs font-semibold text-neutral-700">{row.status}</p>
      <dl className="mt-2 space-y-1.5">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-xs text-neutral-500">Jumlah pesanan</dt>
          <dd className="font-mono-num text-xs font-semibold text-neutral-900">
            {numberFormatter.format(value)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-xs text-neutral-500">Persentase</dt>
          <dd className="font-mono-num text-xs font-semibold text-neutral-900">
            {percent.toFixed(1)}%
          </dd>
        </div>
      </dl>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="space-y-3" aria-label="Memuat distribusi status order">
      <Skeleton className="h-[300px] w-full rounded-lg" />
      <div className="grid grid-cols-3 gap-2">
        <Skeleton className="h-10 rounded-lg" />
        <Skeleton className="h-10 rounded-lg" />
        <Skeleton className="h-10 rounded-lg" />
      </div>
    </div>
  );
}

export function OrderDistributionChart({
  data = [],
  source = "combined",
  isLoading = false,
  isError = false,
  isRetrying = false,
  onRetry,
  className,
}) {
  const series = useMemo(() => {
    const rows = (Array.isArray(data) ? data : []).map((item) => {
      const status = String(item?.status ?? "Lainnya");
      const meta = STATUS_META[status] ?? {
        label: status,
        color: CHART_COLORS.slate,
      };
      return {
        status,
        label: meta.label,
        count: toNumber(item?.count),
        color: meta.color,
      };
    });

    const order = ["Baru", "Diproses", "Selesai"];
    rows.sort((a, b) => {
      const ai = order.indexOf(a.status);
      const bi = order.indexOf(b.status);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

    const total = rows.reduce((sum, item) => sum + item.count, 0);
    return rows.map((item) => ({ ...item, __total: total }));
  }, [data]);

  const total = series[0]?.__total ?? 0;
  const hasData = series.some((item) => item.count > 0);
  const isHistoricalOnly = source === "historical";

  return (
    <Card
      className={cn(
        "h-full min-w-0 gap-0 border-neutral-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <CardHeader className="border-b border-neutral-200/80 px-4 py-4 sm:px-5">
        <CardTitle className="text-base text-neutral-900">
          Distribusi Status Order
        </CardTitle>
        <CardDescription className="mt-1 text-neutral-500">
          Perbandingan jumlah pesanan berdasarkan status kerja (Baru, Diproses,
          Selesai).
        </CardDescription>
      </CardHeader>

      <CardContent className="min-w-0 p-4 sm:p-5">
        {isError ? (
          <ErrorState
            title="Gagal memuat distribusi status"
            message="Data status order belum dapat ditampilkan."
            onRetry={onRetry}
            isRetrying={isRetrying}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : isLoading ? (
          <ChartSkeleton />
        ) : isHistoricalOnly ? (
          <EmptyState
            icon={BarChart3}
            title="Status order tidak tersedia"
            description="Distribusi status kerja hanya berlaku untuk data operasional ERP. Pilih Gabungan atau Operasional untuk melihatnya."
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : !hasData ? (
          <EmptyState
            icon={BarChart3}
            title="Belum ada distribusi status"
            description="Belum ada pesanan operasional pada periode yang dipilih."
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={series}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                barCategoryGap="28%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="status"
                  tick={{ fill: "#64748B", fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                  width={36}
                />
                <Tooltip content={<StatusTooltip />} cursor={{ fill: "#F8FAFC" }} />
                <Bar dataKey="count" name="Jumlah Pesanan" radius={[8, 8, 0, 0]} maxBarSize={72}>
                  {series.map((item) => (
                    <Cell key={item.status} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {series.map((item) => {
                const percent = total > 0 ? (item.count / total) * 100 : 0;
                return (
                  <div
                    key={item.status}
                    className="min-w-0 rounded-lg border border-neutral-200/80 bg-neutral-50/60 px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <p className="truncate text-[11px] text-neutral-500">
                        {item.label}
                      </p>
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="font-mono-num text-sm font-bold text-neutral-900">
                        {numberFormatter.format(item.count)}
                      </span>
                      <span className="font-mono-num text-[10px] text-neutral-400">
                        ({percent.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default OrderDistributionChart;
