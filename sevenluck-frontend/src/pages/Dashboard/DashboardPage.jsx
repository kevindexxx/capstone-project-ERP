import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Plus,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { DataQualityBanner } from "@/components/analytics/DataQualityBanner";
import { KpiCardGrid } from "@/components/analytics/KpiCardGrid";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PERIOD_PRESETS,
  buildAnalyticsParams,
} from "@/constants/analyticsOptions";
import { useAuth } from "@/hooks/useAuth";
import {
  useAnalyticsSummary,
  useOrderStatus,
  useSalesTrend,
} from "@/hooks/useAnalytics";
import { useOrdersList } from "@/hooks/useOrders";
import { cn } from "@/utils/cn";
import {
  formatDate,
  formatDateInput,
  formatRupiah,
} from "@/utils/formatters";
import {
  getDeadlineWarning,
  getOrderCode,
  getOrderId,
} from "@/utils/orderList";

const DASHBOARD_PERIOD_OPTIONS = ["month", "week", "day"]
  .map((value) => PERIOD_PRESETS.find((option) => option.value === value))
  .filter(Boolean);

// Warna seri grafik: tinta hitam & amber (selaras dengan logo Sevenluck).
const TREND_COLORS = {
  operational: "#171717",
  historical: "#D97706",
};

const STATUS_BAR_COLORS = {
  Baru: "bg-blue-500",
  Diproses: "bg-amber-500",
  Selesai: "bg-emerald-500",
};

const fullDateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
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

function capitalize(value) {
  if (typeof value !== "string" || !value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatTrendPeriod(value, granularity) {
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

function buildTrendSeries(trend) {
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

  for (const point of trend.operational_sales_trend ?? []) {
    const bucket = getBucket(point?.period);
    bucket.operational += toNumber(point?.verified_revenue);
    bucket.operationalOrders += toNumber(point?.order_count);
  }

  for (const point of trend.historical_sales_trend ?? []) {
    const bucket = getBucket(point?.period);
    bucket.historical += toNumber(point?.verified_revenue);
    bucket.historicalOrders += toNumber(point?.order_count);
  }

  return [...buckets.values()].sort((a, b) =>
    String(a.period).localeCompare(String(b.period)),
  );
}

function ChartSkeleton() {
  return (
    <div className="space-y-4" aria-label="Memuat tren penjualan">
      <Skeleton className="h-[260px] w-full rounded-lg" />
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

function StatusListSkeleton() {
  return (
    <div className="space-y-5" aria-label="Memuat distribusi status">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-4 w-10" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

function UrgentListSkeleton() {
  return (
    <div className="space-y-2" aria-label="Memuat tindakan segera">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="flex items-start gap-3 py-2">
          <Skeleton className="size-8 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState("month");

  const analyticsParams = useMemo(
    () => buildAnalyticsParams({ preset: period, source: "combined" }),
    [period],
  );

  const summaryQuery = useAnalyticsSummary(analyticsParams);
  const trendQuery = useSalesTrend(analyticsParams);
  const statusQuery = useOrderStatus(analyticsParams);

  const urgentParams = useMemo(() => {
    const horizon = new Date();
    horizon.setDate(horizon.getDate() + 2);
    return {
      sort: "deadline_asc",
      limit: 50,
      deadline_end: formatDateInput(horizon),
    };
  }, []);

  const urgentQuery = useOrdersList(urgentParams);

  const firstName =
    typeof user?.name === "string" && user.name.trim()
      ? user.name.trim().split(/\s+/)[0]
      : "Pengguna";
  const todayLabel = capitalize(fullDateFormatter.format(new Date()));

  const trendSeries = useMemo(
    () => buildTrendSeries(trendQuery.data),
    [trendQuery.data],
  );
  const hasTrendData = trendSeries.some(
    (point) =>
      point.operational > 0 ||
      point.historical > 0 ||
      point.operationalOrders > 0 ||
      point.historicalOrders > 0,
  );

  const statusItems = Array.isArray(statusQuery.data?.data)
    ? statusQuery.data.data
    : [];
  const statusTotal = statusItems.reduce(
    (total, item) => total + toNumber(item?.count),
    0,
  );

  const urgentOrders = useMemo(() => {
    const list = Array.isArray(urgentQuery.data?.data)
      ? urgentQuery.data.data
      : [];

    return list
      .map((order) => ({
        id: getOrderId(order),
        code: getOrderCode(order),
        customer:
          typeof order?.customer_name === "string" && order.customer_name.trim()
            ? order.customer_name.trim()
            : "Tanpa nama",
        deadline: order?.deadline_date,
        warning: getDeadlineWarning(order),
      }))
      .filter((order) => order.id && order.warning)
      .sort((a, b) => String(a.deadline).localeCompare(String(b.deadline)))
      .slice(0, 4);
  }, [urgentQuery.data]);

  const summaryLoading =
    summaryQuery.isPending || summaryQuery.isPlaceholderData;
  const trendLoading =
    trendQuery.isPending || trendQuery.isPlaceholderData;
  const statusLoading =
    statusQuery.isPending || statusQuery.isPlaceholderData;
  const urgentLoading = urgentQuery.isPending;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Ringkasan Operasional"
        description={`Selamat datang kembali, ${firstName}. ${todayLabel}.`}
        action={
          <>
            <div
              role="group"
              aria-label="Filter periode dashboard"
              className="inline-flex w-full items-center rounded-full bg-white p-1 sm:w-auto"
            >
              {DASHBOARD_PERIOD_OPTIONS.map((option) => {
                const isActive = period === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setPeriod(option.value)}
                    className={cn(
                      "flex-1 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 sm:flex-none",
                      isActive
                        ? "bg-neutral-950 text-white"
                        : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <Button
              asChild
              className="w-full rounded-full bg-neutral-950 px-5 text-white shadow-none hover:bg-neutral-800 sm:w-auto"
            >
              <Link to="/orders/new">
                <Plus className="text-yellow-400" aria-hidden="true" />
                Pesanan Baru
              </Link>
            </Button>
          </>
        }
      />

      <DataQualityBanner params={analyticsParams} />

      {summaryQuery.isError ? (
        <ErrorState
          title="Gagal memuat ringkasan"
          message="Metrik utama belum dapat dimuat. Periksa koneksi lalu coba lagi."
          onRetry={() => summaryQuery.refetch()}
          isRetrying={summaryQuery.isFetching}
        />
      ) : (
        <KpiCardGrid
          summary={summaryQuery.data}
          isLoading={summaryLoading}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="gap-4 rounded-none border-0 bg-transparent py-0 shadow-none lg:col-span-7">
          <CardHeader className="px-1 py-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <CardTitle className="text-lg font-bold text-neutral-900">
                  Tren Penjualan Terkini
                </CardTitle>
                <CardDescription className="mt-1 text-neutral-500">
                  Nilai pesanan operasional dibanding historis tervalidasi.
                </CardDescription>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-neutral-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: TREND_COLORS.operational }}
                      aria-hidden="true"
                    />
                    Operasional ERP
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: TREND_COLORS.historical }}
                      aria-hidden="true"
                    />
                    Historis Tervalidasi
                  </span>
                </div>
              </div>

              <Link
                to="/analytics"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-neutral-900 transition-colors hover:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                Lihat Analitik Lengkap
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </CardHeader>

          <CardContent className="rounded-3xl bg-white p-5">
            {trendQuery.isError ? (
              <ErrorState
                title="Gagal memuat tren"
                message="Grafik penjualan belum dapat ditampilkan."
                onRetry={() => trendQuery.refetch()}
                isRetrying={trendQuery.isFetching}
                className="border-0 bg-transparent px-2 py-8 shadow-none"
              />
            ) : trendLoading ? (
              <ChartSkeleton />
            ) : !hasTrendData ? (
              <EmptyState
                icon={TrendingUp}
                title="Belum ada data tren"
                description="Tren penjualan akan muncul setelah pesanan operasional atau data historis tervalidasi tersedia pada periode ini."
                className="border-0 bg-transparent px-2 py-8 shadow-none"
              />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trendSeries}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="dashboardOperationalFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={TREND_COLORS.operational}
                          stopOpacity={0.22}
                        />
                        <stop
                          offset="100%"
                          stopColor={TREND_COLORS.operational}
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                      <linearGradient
                        id="dashboardHistoricalFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={TREND_COLORS.historical}
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="100%"
                          stopColor={TREND_COLORS.historical}
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E5E5E5"
                    />
                    <XAxis
                      dataKey="period"
                      tickFormatter={(value) =>
                        formatTrendPeriod(value, analyticsParams.period)
                      }
                      tick={{ fill: "#737373", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "#E5E5E5" }}
                      minTickGap={24}
                    />
                    <YAxis
                      tickFormatter={formatCompactRupiah}
                      tick={{ fill: "#737373", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={72}
                    />
                    <Tooltip
                      cursor={{
                        stroke: "#D4D4D4",
                        strokeDasharray: "4 4",
                      }}
                      contentStyle={{
                        borderRadius: 16,
                        border: "1px solid #E5E5E5",
                        boxShadow: "0 8px 24px rgba(10, 10, 10, 0.08)",
                        fontSize: 12,
                      }}
                      labelStyle={{ color: "#262626", fontWeight: 600 }}
                      labelFormatter={(label) =>
                        formatTrendPeriod(label, analyticsParams.period)
                      }
                      formatter={(value, name) => [
                        formatRupiah(value),
                        name,
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="operational"
                      name="Operasional ERP"
                      stroke={TREND_COLORS.operational}
                      strokeWidth={2.25}
                      fill="url(#dashboardOperationalFill)"
                      activeDot={{ r: 4 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="historical"
                      name="Historis Tervalidasi"
                      stroke={TREND_COLORS.historical}
                      strokeWidth={2.25}
                      fill="url(#dashboardHistoricalFill)"
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-5">
          <Card className="gap-4 rounded-none border-0 bg-transparent py-0 shadow-none">
            <CardHeader className="flex flex-row items-start justify-between gap-3 px-1 py-0">
              <div className="min-w-0">
                <CardTitle className="text-lg font-bold text-neutral-900">
                  Distribusi Status Pesanan
                </CardTitle>
                <CardDescription className="mt-1 text-neutral-500">
                  Status pengerjaan operasional pada periode ini.
                </CardDescription>
              </div>
              <span className="font-mono-num shrink-0 rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-semibold text-neutral-900">
                {statusLoading ? "—" : `${statusTotal} pesanan`}
              </span>
            </CardHeader>

            <CardContent className="rounded-3xl bg-white p-5">
              {statusQuery.isError ? (
                <ErrorState
                  title="Gagal memuat status"
                  message="Distribusi status pesanan belum dapat ditampilkan."
                  onRetry={() => statusQuery.refetch()}
                  isRetrying={statusQuery.isFetching}
                  className="border-0 bg-transparent px-2 py-8 shadow-none"
                />
              ) : statusLoading ? (
                <StatusListSkeleton />
              ) : statusTotal === 0 ? (
                <EmptyState
                  icon={CheckCircle2}
                  title="Belum ada pesanan"
                  description="Belum ada pesanan operasional pada periode yang dipilih."
                  className="border-0 bg-transparent px-2 py-8 shadow-none"
                />
              ) : (
                <ul className="space-y-5">
                  {statusItems.map((item) => {
                    const count = toNumber(item.count);
                    const percentage =
                      statusTotal > 0
                        ? Math.round((count / statusTotal) * 100)
                        : 0;

                    return (
                      <li key={item.status}>
                        <div className="flex items-center justify-between gap-3">
                          <StatusBadge type="work" status={item.status} />
                          <div className="flex min-w-0 items-baseline gap-2">
                            <span className="font-mono-num text-sm font-semibold text-neutral-800">
                              {count}
                            </span>
                            <span className="font-mono-num text-[11px] text-neutral-400">
                              {percentage}%
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all",
                              STATUS_BAR_COLORS[item.status] ?? "bg-neutral-400",
                            )}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="gap-4 rounded-none border-0 bg-transparent py-0 shadow-none">
            <CardHeader className="flex flex-row items-start justify-between gap-3 px-1 py-0">
              <div className="min-w-0">
                <CardTitle className="text-lg font-bold text-neutral-900">
                  Perlu Tindakan Segera
                </CardTitle>
                <CardDescription className="mt-1 text-neutral-500">
                  Pesanan mendekati atau melewati deadline.
                </CardDescription>
              </div>
              <Link
                to="/orders?sort=deadline_asc"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-neutral-900 transition-colors hover:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                Lihat semua
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </CardHeader>

            <CardContent className="rounded-3xl bg-white p-3">
              {urgentQuery.isError ? (
                <ErrorState
                  title="Gagal memuat tindakan"
                  message="Daftar pesanan mendesak belum dapat ditampilkan."
                  onRetry={() => urgentQuery.refetch()}
                  isRetrying={urgentQuery.isFetching}
                  className="border-0 bg-transparent px-2 py-8 shadow-none"
                />
              ) : urgentLoading ? (
                <UrgentListSkeleton />
              ) : urgentOrders.length === 0 ? (
                <EmptyState
                  icon={CheckCircle2}
                  title="Tidak ada pesanan mendesak"
                  description="Semua pesanan aktif masih dalam tenggat yang aman."
                  className="border-0 bg-transparent px-2 py-8 shadow-none"
                />
              ) : (
                <ul className="space-y-1">
                  {urgentOrders.map((order) => {
                    const isLate = order.warning === "Terlambat";

                    return (
                      <li key={order.id}>
                        <Link
                          to={`/orders/${order.id}`}
                          className="group flex items-start gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                              isLate
                                ? "bg-rose-50 text-rose-600"
                                : "bg-amber-50 text-amber-600",
                            )}
                            aria-hidden="true"
                          >
                            {isLate ? (
                              <CalendarClock className="size-4" />
                            ) : (
                              <Clock3 className="size-4" />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-mono-num truncate text-sm font-semibold text-neutral-800 group-hover:underline">
                                {order.code}
                              </p>
                              <StatusBadge
                                type="deadline"
                                status={order.warning}
                                className="shrink-0"
                              />
                            </div>
                            <p className="mt-0.5 truncate text-xs text-neutral-500">
                              {order.customer}
                            </p>
                            <p className="mt-1 text-[11px] text-neutral-400">
                              Deadline {formatDate(order.deadline)}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
