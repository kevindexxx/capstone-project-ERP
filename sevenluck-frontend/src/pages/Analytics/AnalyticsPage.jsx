import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Info,
  Layers,
  Loader2,
  RotateCcw,
  Upload,
} from "lucide-react";

import { DataQualityMonitoringCard } from "@/components/analytics/DataQualityMonitoringCard";
import { HistoricalKpiCardGrid } from "@/components/analytics/HistoricalKpiCardGrid";
import { HistoricalMonthlyTrendChart } from "@/components/analytics/HistoricalMonthlyTrendChart";
import { HistoricalPaymentStatusChart } from "@/components/analytics/HistoricalPaymentStatusChart";
import { HistoricalServiceDistributionChart } from "@/components/analytics/HistoricalServiceDistributionChart";
import { KpiCardGrid } from "@/components/analytics/KpiCardGrid";
import { OrderDistributionChart } from "@/components/analytics/OrderDistributionChart";
import { SalesTrendChart } from "@/components/analytics/SalesTrendChart";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  DATA_SOURCES,
  DEFAULT_DATA_SOURCE,
  DEFAULT_PERIOD_PRESET,
  PERIOD_PRESETS,
  buildAnalyticsParams,
  toIsoDate,
} from "@/constants/analyticsOptions";
import {
  useAnalyticsSummary,
  useDataQuality,
  useExportAnalytics,
  useImportAnalytics,
  useOrderStatus,
  useSalesTrend,
} from "@/hooks/useAnalytics";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import { formatDate, formatRupiah } from "@/utils/formatters";

const SELECTABLE_PRESETS = PERIOD_PRESETS.filter((option) =>
  ["day", "week", "month", "all_time", "custom"].includes(option.value),
);

const CUSTOM_RANGE_DAYS = 30;
const numberFormatter = new Intl.NumberFormat("id-ID");

const SOURCE_ICONS = {
  combined: Layers,
  operational: Activity,
  historical: Database,
};

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function getLastDaysRange(days = CUSTOM_RANGE_DAYS) {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - (days - 1));

  return {
    start_date: toIsoDate(start),
    end_date: toIsoDate(end),
  };
}

function readSource(searchParams) {
  const value = searchParams.get("source");
  return DATA_SOURCES.some((option) => option.value === value)
    ? value
    : DEFAULT_DATA_SOURCE;
}

function readPreset(searchParams) {
  const value = searchParams.get("preset");
  return SELECTABLE_PRESETS.some((option) => option.value === value)
    ? value
    : DEFAULT_PERIOD_PRESET;
}

function FilterPill({ active, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300",
        active
          ? "border-neutral-900 bg-neutral-950 text-white shadow-xs"
          : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900",
      )}
    >
      {children}
    </button>
  );
}

function SourceBadge({ included }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
        included
          ? "bg-neutral-900 text-white"
          : "bg-neutral-200 text-neutral-500",
      )}
    >
      {included ? "Aktif" : "Tidak disertakan"}
    </span>
  );
}

function ComparisonRow({ label, value, tone = "default" }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd
        className={cn(
          "font-mono-num shrink-0 text-sm font-semibold",
          tone === "warning" ? "text-amber-700" : "text-neutral-800",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

export function AnalyticsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isSuperAdmin } = useAuth();

  const source = readSource(searchParams);
  const preset = readPreset(searchParams);
  const startDate = searchParams.get("start_date") ?? "";
  const endDate = searchParams.get("end_date") ?? "";

  const activeSource =
    DATA_SOURCES.find((option) => option.value === source) ?? DATA_SOURCES[0];
  const ActiveSourceIcon = SOURCE_ICONS[source] ?? Layers;
  const activePreset =
    SELECTABLE_PRESETS.find((option) => option.value === preset) ??
    SELECTABLE_PRESETS[0];

  const updateSearchParams = useCallback(
    (updates) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);

          Object.entries(updates).forEach(([key, value]) => {
            if (value === null || value === undefined || value === "") {
              next.delete(key);
            } else {
              next.set(key, String(value));
            }
          });

          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const handleSourceChange = (value) => {
    // Dataset DS bersifat lintas periode. Saat pill "Data Historis DS" dipilih
    // dari preset relatif, pindahkan ke "Semua Waktu" agar seluruh baris
    // langsung tampil. Custom Range tetap bisa dipilih pengguna setelahnya.
    if (value === "historical" && ["day", "week", "month"].includes(preset)) {
      updateSearchParams({
        source: value,
        preset: "all_time",
        start_date: null,
        end_date: null,
      });
      return;
    }

    updateSearchParams({ source: value });
  };

  // Jaga agar URL yang dibuat manual tidak menyimpan rentang tanggal terbalik.
  useEffect(() => {
    if (!startDate || !endDate || startDate <= endDate) return;
    updateSearchParams({ start_date: startDate, end_date: startDate });
  }, [startDate, endDate, updateSearchParams]);

  const handlePresetChange = (value) => {
    if (value !== "custom") {
      updateSearchParams({ preset: value });
      return;
    }

    if (!startDate || !endDate) {
      const fallbackRange = getLastDaysRange();
      updateSearchParams({
        preset: "custom",
        start_date: startDate || fallbackRange.start_date,
        end_date: endDate || fallbackRange.end_date,
      });
      return;
    }

    updateSearchParams({ preset: "custom" });
  };

  const handleStartDateChange = (event) => {
    const value = event.target.value;

    if (value && endDate && value > endDate) {
      updateSearchParams({
        preset: "custom",
        start_date: value,
        end_date: value,
      });
      return;
    }

    updateSearchParams({ preset: "custom", start_date: value });
  };

  const handleEndDateChange = (event) => {
    const value = event.target.value;

    if (value && startDate && value < startDate) {
      updateSearchParams({
        preset: "custom",
        start_date: value,
        end_date: value,
      });
      return;
    }

    updateSearchParams({ preset: "custom", end_date: value });
  };

  const handleLastDays = () => {
    updateSearchParams({ preset: "custom", ...getLastDaysRange() });
  };

  const handleResetFilters = () => {
    updateSearchParams({
      source: null,
      preset: null,
      start_date: null,
      end_date: null,
    });
  };

  const analyticsParams = useMemo(
    () =>
      buildAnalyticsParams({
        preset,
        source,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
    [preset, source, startDate, endDate],
  );

  const activeFilterParams = useMemo(
    () => ({
      start_date: analyticsParams.start_date,
      end_date: analyticsParams.end_date,
      source,
    }),
    [analyticsParams.start_date, analyticsParams.end_date, source],
  );

  const exportAnalytics = useExportAnalytics();
  const importAnalytics = useImportAnalytics();
  const importInputRef = useRef(null);

  const handleExport = (format) => {
    if (!isSuperAdmin || exportAnalytics.isPending) return;
    exportAnalytics.mutate({ ...activeFilterParams, format });
  };

  const handleImportClick = () => {
    if (!isSuperAdmin || importAnalytics.isPending) return;
    importInputRef.current?.click();
  };

  const handleImportFileChange = (event) => {
    const file = event.target.files?.[0];
    // reset agar file yang sama bisa dipilih ulang
    event.target.value = "";
    if (!file || !isSuperAdmin || importAnalytics.isPending) return;
    importAnalytics.mutate(file, {
      onSuccess: () => {
        // Data historis umumnya lintas periode (bukan bulan berjalan), jadi pindah ke
        // "Semua Waktu" agar hasil import langsung terlihat di dashboard.
        updateSearchParams({
          source: "combined",
          preset: "all_time",
          start_date: null,
          end_date: null,
        });
      },
    });
  };

  const summaryQuery = useAnalyticsSummary(analyticsParams);
  const trendQuery = useSalesTrend(analyticsParams);
  const statusQuery = useOrderStatus(analyticsParams);
  const qualityQuery = useDataQuality(analyticsParams);

  const summaryLoading =
    summaryQuery.isPending || summaryQuery.isPlaceholderData;
  const trendLoading = trendQuery.isPending || trendQuery.isPlaceholderData;
  const statusLoading = statusQuery.isPending || statusQuery.isPlaceholderData;
  const qualityLoading =
    qualityQuery.isPending || qualityQuery.isPlaceholderData;

  const summary = summaryQuery.data ?? {};
  const kpi = summary.kpi ?? {};
  const quality = qualityQuery.data ?? {};
  const isHistoricalMode = source === "historical";
  const historicalInsights = summary.historical_insights ?? {};

  const statusData = Array.isArray(statusQuery.data?.data)
    ? statusQuery.data.data
    : [];

  const operationalIncluded = source !== "historical";
  const historicalIncluded = source !== "operational";

  const historicalPoints = trendQuery.data?.historical_sales_trend ?? [];
  const hasHistoricalData = historicalPoints.some(
    (point) =>
      toNumber(point?.verified_revenue) > 0 ||
      toNumber(point?.order_count) > 0,
  );
  const showHistoricalFallback =
    source === "historical" &&
    !trendLoading &&
    !trendQuery.isError &&
    !hasHistoricalData;

  const unverified = toNumber(quality.unverified_records_count);
  const totalHistoricalRecords = toNumber(quality.total_records);
  const verifiedHistoricalRecords = toNumber(quality.verified_records_count);
  const excludedRecords = Array.isArray(quality.excluded_records)
    ? quality.excluded_records
    : [];

  const rangeLabel = useMemo(() => {
    const rangeStart = analyticsParams.start_date;
    const rangeEnd = analyticsParams.end_date;

    if (rangeStart && rangeEnd) {
      return rangeStart === rangeEnd
        ? formatDate(rangeStart)
        : `${formatDate(rangeStart)} – ${formatDate(rangeEnd)}`;
    }
    if (rangeStart) return `Sejak ${formatDate(rangeStart)}`;
    if (rangeEnd) return `Sampai ${formatDate(rangeEnd)}`;
    return "Seluruh periode";
  }, [analyticsParams.start_date, analyticsParams.end_date]);

  const hasActiveFilter = Boolean(
    source !== DEFAULT_DATA_SOURCE ||
      preset !== DEFAULT_PERIOD_PRESET ||
      startDate ||
      endDate,
  );

  const operationalValue = (value, formatter = numberFormatter.format) =>
    operationalIncluded && !summaryLoading ? formatter(toNumber(value)) : "—";
  const historicalQualityValue = (value, formatter = numberFormatter.format) =>
    historicalIncluded && !qualityLoading ? formatter(toNumber(value)) : "—";
  const historicalRevenueValue = (value, formatter = numberFormatter.format) =>
    historicalIncluded && !summaryLoading ? formatter(toNumber(value)) : "—";

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Sales Analytics"
        description="Analisis tren penjualan, distribusi pesanan, dan integrasi data historis Sevenluck Apparel"
        action={
          isSuperAdmin ? (
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <input
                ref={importInputRef}
                type="file"
                accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="hidden"
                onChange={handleImportFileChange}
              />
              <Button
                type="button"
                variant="outline"
                disabled={importAnalytics.isPending}
                onClick={handleImportClick}
                aria-label="Import data historis"
                className="h-9 w-full gap-2 border-neutral-300 bg-white px-3.5 font-semibold text-neutral-800 shadow-xs hover:bg-neutral-50 sm:w-auto"
              >
                {importAnalytics.isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="size-4" aria-hidden="true" />
                )}
                {importAnalytics.isPending ? "Mengimpor..." : "Import Data"}
              </Button>

              <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  disabled={exportAnalytics.isPending}
                  aria-label="Export data penjualan"
                  className="h-9 w-full gap-2 border border-neutral-900 bg-neutral-950 px-3.5 font-semibold text-white shadow-xs hover:bg-neutral-800 focus-visible:ring-neutral-300 sm:w-auto"
                >
                  {exportAnalytics.isPending ? (
                    <Loader2
                      className="size-4 animate-spin text-yellow-300"
                      aria-hidden="true"
                    />
                  ) : (
                    <Download
                      className="size-4 text-yellow-300"
                      aria-hidden="true"
                    />
                  )}
                  Export Data
                  <ChevronDown
                    className="size-3.5 text-neutral-400"
                    aria-hidden="true"
                  />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-72 border-neutral-200 bg-white"
              >
                <DropdownMenuLabel className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                  Export Data Penjualan
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-neutral-100" />

                <DropdownMenuItem
                  disabled={exportAnalytics.isPending}
                  onSelect={() => handleExport("xlsx")}
                  className="items-start gap-2.5 py-2.5"
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                    <FileSpreadsheet aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium text-neutral-900">
                      Export ke Excel (.xlsx)
                    </span>
                    <span className="text-[11px] leading-relaxed text-neutral-500">
                      2 sheet: Ringkasan KPI &amp; Data Penjualan
                    </span>
                  </span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  disabled={exportAnalytics.isPending}
                  onSelect={() => handleExport("csv")}
                  className="items-start gap-2.5 py-2.5"
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-amber-50 text-amber-600">
                    <FileText aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium text-neutral-900">
                      Export ke CSV (.csv)
                    </span>
                    <span className="text-[11px] leading-relaxed text-neutral-500">
                      Format siap olah Data Science / Excel
                    </span>
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : null
        }
      />

      <Card className="gap-0 border-neutral-200/80 bg-white py-0 shadow-xs">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                Sumber Data
              </p>
              <div
                role="group"
                aria-label="Filter sumber data"
                className="mt-2 flex flex-wrap gap-2"
              >
                {DATA_SOURCES.map((option) => {
                  const Icon = SOURCE_ICONS[option.value] ?? Layers;
                  return (
                    <FilterPill
                      key={option.value}
                      active={source === option.value}
                      onClick={() => handleSourceChange(option.value)}
                    >
                      <Icon className="size-3.5" aria-hidden="true" />
                      {option.label}
                    </FilterPill>
                  );
                })}
              </div>
            </div>

            <div className="min-w-0 xl:text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                Periode
              </p>
              <div
                role="group"
                aria-label="Filter periode analitik"
                className="mt-2 flex flex-wrap gap-2 xl:justify-end"
              >
                {SELECTABLE_PRESETS.map((option) => (
                  <FilterPill
                    key={option.value}
                    active={preset === option.value}
                    onClick={() => handlePresetChange(option.value)}
                  >
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    {option.label}
                  </FilterPill>
                ))}
              </div>
            </div>
          </div>

          {preset === "custom" && (
            <div className="grid grid-cols-1 gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,220px)_minmax(0,220px)_auto] lg:items-end">
              <div className="min-w-0">
                <label
                  htmlFor="analytics-start-date"
                  className="mb-1.5 block text-xs font-medium text-neutral-600"
                >
                  Tanggal mulai
                </label>
                <Input
                  id="analytics-start-date"
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={handleStartDateChange}
                  className="w-full"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="analytics-end-date"
                  className="mb-1.5 block text-xs font-medium text-neutral-600"
                >
                  Tanggal akhir
                </label>
                <Input
                  id="analytics-end-date"
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={handleEndDateChange}
                  className="w-full"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleLastDays}
                className="w-full sm:col-span-2 lg:w-auto lg:col-span-1"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                30 Hari Terakhir
              </Button>
            </div>
          )}

          <div className="flex flex-col gap-2 border-t border-neutral-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="min-w-0 text-xs leading-relaxed text-neutral-500">
              Menampilkan{" "}
              <span className="font-medium text-neutral-700">
                {activeSource.label}
              </span>{" "}
              · {activePreset.label} ·{" "}
              <span className="font-medium text-neutral-700">{rangeLabel}</span>
            </p>

            {hasActiveFilter && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="w-fit shrink-0 text-neutral-500 hover:text-neutral-800"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset filter
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {showHistoricalFallback && (
        <div
          role="status"
          className={cn(
            "flex items-start gap-3 rounded-xl border px-4 py-3.5 shadow-xs",
            source === "historical"
              ? "border-amber-200/80 bg-amber-50/70"
              : "border-sky-200/80 bg-sky-50/60",
          )}
        >
          <span
            className={cn(
              "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border bg-white",
              source === "historical"
                ? "border-amber-200 text-amber-600"
                : "border-sky-200 text-sky-600",
            )}
          >
            <AlertTriangle className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                "text-sm font-semibold leading-relaxed",
                source === "historical" ? "text-amber-900" : "text-sky-900",
              )}
            >
              Dataset historis DS belum tersedia pada periode ini
            </p>
            <p
              className={cn(
                "mt-1 text-xs leading-relaxed",
                source === "historical"
                  ? "text-amber-800/80"
                  : "text-sky-800/80",
              )}
            >
              {source === "historical"
                ? "Tidak ada transaksi historis tervalidasi yang dapat ditampilkan. Data operasional ERP tetap berjalan normal dan dapat dilihat dengan memilih filter Gabungan atau Operasional."
                : "Data operasional ERP tetap ditampilkan secara normal. Tidak ada perhitungan yang gagal karena dataset historis DS kosong."}
            </p>
          </div>
        </div>
      )}

      {/* Kualitas data historis ditampilkan lewat DataQualityMonitoringCard /
          ringkasan perbandingan agar tidak ada peringatan ganda di mode gabungan. */}

      {summaryQuery.isError ? (
        <ErrorState
          title="Gagal memuat ringkasan analitik"
          message="Metrik utama belum dapat dimuat. Periksa koneksi lalu coba lagi."
          onRetry={() => summaryQuery.refetch()}
          isRetrying={summaryQuery.isFetching}
        />
      ) : isHistoricalMode ? (
        <HistoricalKpiCardGrid summary={summary} isLoading={summaryLoading} />
      ) : (
        <KpiCardGrid summary={summary} isLoading={summaryLoading} source={source} />
      )}

      {isHistoricalMode ? (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <HistoricalMonthlyTrendChart
              data={historicalInsights.monthly_trend ?? []}
              isLoading={summaryLoading}
              isError={summaryQuery.isError}
              isRetrying={summaryQuery.isFetching}
              onRetry={() => summaryQuery.refetch()}
              className="lg:col-span-7"
            />

            <HistoricalServiceDistributionChart
              data={historicalInsights.service_distribution ?? []}
              isLoading={summaryLoading}
              isError={summaryQuery.isError}
              isRetrying={summaryQuery.isFetching}
              onRetry={() => summaryQuery.refetch()}
              className="lg:col-span-5"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <HistoricalPaymentStatusChart
              data={historicalInsights.payment_status_distribution ?? []}
              isLoading={summaryLoading}
              isError={summaryQuery.isError}
              isRetrying={summaryQuery.isFetching}
              onRetry={() => summaryQuery.refetch()}
              className="lg:col-span-5"
            />

            <DataQualityMonitoringCard
              quality={quality}
              isLoading={qualityLoading}
              isError={qualityQuery.isError}
              isRetrying={qualityQuery.isFetching}
              onRetry={() => qualityQuery.refetch()}
              className="lg:col-span-7"
            />
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <SalesTrendChart
              data={trendQuery.data}
              period={analyticsParams.period}
              source={source}
              isLoading={trendLoading}
              isError={trendQuery.isError}
              isRetrying={trendQuery.isFetching}
              onRetry={() => trendQuery.refetch()}
              className="lg:col-span-7"
            />

            <OrderDistributionChart
              data={statusData}
              source={source}
              isLoading={statusLoading}
              isError={statusQuery.isError}
              isRetrying={statusQuery.isFetching}
              onRetry={() => statusQuery.refetch()}
              className="lg:col-span-5"
            />
          </div>

          {source === "operational" && (
            <>
              <div className="border-t border-neutral-200/80 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                  Data Historis DS (konteks tambahan)
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Ditampilkan agar admin tetap dapat melihat data historis saat
                  filter Operasional ERP aktif. Nilai historis tidak digabung ke
                  KPI operasional.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <HistoricalMonthlyTrendChart
                  data={historicalInsights.monthly_trend ?? []}
                  isLoading={summaryLoading}
                  isError={summaryQuery.isError}
                  isRetrying={summaryQuery.isFetching}
                  onRetry={() => summaryQuery.refetch()}
                  className="lg:col-span-7"
                />

                <HistoricalServiceDistributionChart
                  data={historicalInsights.service_distribution ?? []}
                  isLoading={summaryLoading}
                  isError={summaryQuery.isError}
                  isRetrying={summaryQuery.isFetching}
                  onRetry={() => summaryQuery.refetch()}
                  className="lg:col-span-5"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <HistoricalPaymentStatusChart
                  data={
                    summary.operational_insights?.payment_status_distribution ?? []
                  }
                  title="Distribusi Status Pembayaran"
                  description="Komposisi status bayar pada pesanan operasional ERP."
                  isLoading={summaryLoading}
                  isError={summaryQuery.isError}
                  isRetrying={summaryQuery.isFetching}
                  onRetry={() => summaryQuery.refetch()}
                  className="lg:col-span-5"
                />

                <DataQualityMonitoringCard
                  quality={summary.operational_data_quality ?? quality}
                  title="Data Quality Monitoring"
                  description="Ringkasan kualitas data pesanan operasional ERP."
                  isLoading={summaryLoading}
                  isError={summaryQuery.isError}
                  isRetrying={summaryQuery.isFetching}
                  onRetry={() => summaryQuery.refetch()}
                  className="lg:col-span-7"
                />
              </div>
            </>
          )}
        </>
      )}

      <Card className="gap-0 border-neutral-200/80 bg-white py-0 shadow-xs">
        <CardHeader className="border-b border-neutral-200/80 px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <CardTitle className="text-base text-neutral-900">
                Ringkasan Perbandingan Sumber Data
              </CardTitle>
              <CardDescription className="mt-1 text-neutral-500">
                Cakupan data yang sedang ditampilkan dan pengecualian data
                historis yang belum terverifikasi.
              </CardDescription>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold text-neutral-800">
              <ActiveSourceIcon className="size-3.5" aria-hidden="true" />
              {activeSource.label}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="min-w-0 rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4">
              <header className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
                    <Activity className="size-4" aria-hidden="true" />
                  </span>
                  <h3 className="truncate text-sm font-semibold text-neutral-800">
                    Operasional ERP
                  </h3>
                </div>
                <SourceBadge included={operationalIncluded} />
              </header>

              <dl className="mt-4 space-y-3">
                <ComparisonRow
                  label="Total pesanan"
                  value={operationalValue(kpi.total_orders)}
                />
                <ComparisonRow
                  label="Total nilai pesanan"
                  value={operationalValue(kpi.total_order_value, formatRupiah)}
                />
                <ComparisonRow
                  label="Payment received"
                  value={operationalValue(kpi.payment_received, formatRupiah)}
                />
              </dl>
            </section>

            <section className="min-w-0 rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4">
              <header className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Database className="size-4" aria-hidden="true" />
                  </span>
                  <h3 className="truncate text-sm font-semibold text-neutral-800">
                    Historis Data Science
                  </h3>
                </div>
                <SourceBadge included={historicalIncluded} />
              </header>

              <dl className="mt-4 space-y-3">
                <ComparisonRow
                  label="Total record historis"
                  value={historicalQualityValue(totalHistoricalRecords)}
                />
                <ComparisonRow
                  label="Omzet tervalidasi"
                  value={historicalRevenueValue(
                    kpi.validated_historical_revenue,
                    formatRupiah,
                  )}
                />
                {source === "combined" && (
                  <>
                    <ComparisonRow
                      label="Nominal Tercatat"
                      value={historicalRevenueValue(
                        summary.historical_kpi?.recorded_revenue,
                        formatRupiah,
                      )}
                      tone="warning"
                    />
                    <ComparisonRow
                      label="Nominal Lolos Validasi"
                      value={historicalRevenueValue(
                        summary.historical_kpi?.validated_revenue,
                        formatRupiah,
                      )}
                    />
                  </>
                )}
                <ComparisonRow
                  label="Data terverifikasi"
                  value={historicalQualityValue(verifiedHistoricalRecords)}
                />
                <ComparisonRow
                  label="Belum terverifikasi"
                  value={historicalQualityValue(unverified)}
                  tone={
                    historicalIncluded && unverified > 0 ? "warning" : "default"
                  }
                />
              </dl>
            </section>
          </div>

          <div className="rounded-lg border border-neutral-200/80 bg-white px-3 py-2.5">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-neutral-500">
              <Info
                className="mt-0.5 size-3.5 shrink-0 text-neutral-400"
                aria-hidden="true"
              />
              <span>
                Nilai operasional dan historis ditampilkan terpisah agar tidak
                terjadi perhitungan ganda.
                {unverified > 0 && historicalIncluded
                  ? ` ${numberFormatter.format(unverified)} data historis belum terverifikasi dikecualikan dari omzet tervalidasi.`
                  : source === "operational"
                    ? " Filter operasional aktif sehingga indikator historis DS tidak disertakan."
                    : " Seluruh data historis pada periode ini sudah terverifikasi."}
              </span>
            </p>
          </div>

          {!isHistoricalMode &&
            historicalIncluded &&
            unverified > 0 &&
            excludedRecords.length > 0 && (
            <div className="min-w-0 rounded-xl border border-amber-200/80 bg-amber-50/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Contoh data historis yang dikecualikan
              </p>
              <ul className="mt-2.5 space-y-2">
                {excludedRecords.slice(0, 3).map((record, index) => (
                  <li
                    key={record.id ?? `${record.source_reference}-${index}`}
                    className="min-w-0 rounded-lg border border-amber-200/70 bg-white px-3 py-2"
                  >
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                      <p className="truncate text-xs font-semibold text-neutral-800">
                        {record.source_reference || "Tanpa referensi"}
                      </p>
                      <p className="font-mono-num shrink-0 text-[11px] text-neutral-500">
                        {record.transaction_date
                          ? formatDate(record.transaction_date)
                          : "Tanggal tidak tersedia"}
                      </p>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-neutral-500">
                      {record.anomaly_note || "Alasan pengecualian tidak dicatat."}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default AnalyticsPage;
