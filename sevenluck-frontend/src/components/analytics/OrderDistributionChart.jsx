import { PieChart as PieChartIcon } from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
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
  Baru: {
    label: "Baru",
    color: CHART_COLORS.neutral,
  },
  Diproses: {
    label: "Diproses",
    color: CHART_COLORS.amber,
  },
  Selesai: {
    label: "Selesai",
    color: CHART_COLORS.emerald,
  },
};

const FALLBACK_META = {
  label: "Lainnya",
  color: CHART_COLORS.slate,
};

const EMPTY_COPY = {
  combined:
    "Belum ada pesanan operasional pada periode ini. Distribusi status hanya dihitung dari data pengerjaan ERP.",
  operational:
    "Belum ada pesanan operasional pada periode yang dipilih.",
  historical:
    "Filter Historis DS tidak menyertakan status pengerjaan. Beralih ke Gabungan atau Operasional untuk melihat distribusi pesanan.",
};

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function DistributionTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) {
    return null;
  }

  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <p className="text-xs font-semibold text-slate-700">{item.label}</p>
      <p className="font-mono-num mt-1 text-xs font-semibold text-slate-900">
        {numberFormatter.format(item.count)} pesanan · {item.percentage}%
      </p>
    </div>
  );
}

function DistributionSkeleton() {
  return (
    <div className="space-y-4" aria-label="Memuat distribusi status">
      <Skeleton className="h-[240px] w-full rounded-lg" />
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-full" />
      </div>
    </div>
  );
}

/**
 * Donut distribusi status pengerjaan + legend jumlah/persentase.
 * Kanal pemesanan/jenis produk belum tersedia pada endpoint
 * GET /analytics/order-status saat ini.
 *
 * @param {object} props
 * @param {Array<{status: string, count: number}>} [props.data]
 * @param {"combined"|"operational"|"historical"} [props.source]
 * @param {boolean} [props.isLoading]
 * @param {boolean} [props.isError]
 * @param {boolean} [props.isRetrying]
 * @param {() => void} [props.onRetry]
 * @param {string} [props.className]
 */
export function OrderDistributionChart({
  data,
  source = "combined",
  isLoading = false,
  isError = false,
  isRetrying = false,
  onRetry,
  className,
}) {
  const items = Array.isArray(data) ? data : [];
  const total = items.reduce((sum, item) => sum + toNumber(item?.count), 0);

  const segments = items.map((item) => {
    const meta = STATUS_META[item?.status] ?? {
      ...FALLBACK_META,
      label: item?.status || FALLBACK_META.label,
    };
    const count = toNumber(item?.count);

    return {
      status: item?.status ?? "Lainnya",
      label: meta.label,
      color: meta.color,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  });

  return (
    <Card
      className={cn(
        "h-full gap-0 border-slate-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <CardHeader className="border-b border-slate-200/80 px-4 py-4 sm:px-5">
        <CardTitle className="text-base text-slate-900">
          Distribusi Status Pesanan
        </CardTitle>
        <CardDescription className="mt-1 text-slate-500">
          Distribusi status pengerjaan dari data operasional ERP.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4 sm:p-5">
        {isError ? (
          <ErrorState
            title="Gagal memuat distribusi"
            message="Distribusi status pesanan belum dapat ditampilkan."
            onRetry={onRetry}
            isRetrying={isRetrying}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : isLoading ? (
          <DistributionSkeleton />
        ) : total === 0 ? (
          <EmptyState
            icon={PieChartIcon}
            title="Belum ada distribusi"
            description={EMPTY_COPY[source] ?? EMPTY_COPY.combined}
            className="border-0 bg-transparent px-2 py-8 shadow-none"
          />
        ) : (
          <div className="flex flex-col gap-4">
            <div className="relative mx-auto w-full max-w-[320px]">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius="62%"
                    outerRadius="88%"
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {segments.map((entry) => (
                      <Cell key={entry.status} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<DistributionTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-num text-3xl font-bold leading-none text-slate-900">
                  {numberFormatter.format(total)}
                </span>
                <span className="mt-1.5 text-xs font-medium text-slate-500">
                  Total pesanan
                </span>
              </div>
            </div>

            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 2xl:grid-cols-3">
              {segments.map((segment) => (
                <li
                  key={segment.status}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-slate-600">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: segment.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{segment.label}</span>
                  </span>
                  <span className="flex shrink-0 items-baseline gap-1.5">
                    <span className="font-mono-num text-sm font-semibold text-slate-800">
                      {numberFormatter.format(segment.count)}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-400">
                      {segment.percentage}%
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default OrderDistributionChart;
