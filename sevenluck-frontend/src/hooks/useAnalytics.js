import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { WORK_STATUSES } from "@/constants/orderOptions";
import {
  exportAnalyticsData,
  getDataQuality,
  getAnalyticsSummary,
  getOrderStatusDistribution,
  getSalesTrend,
  importAnalyticsData,
  sanitizeAnalyticsParams,
} from "@/services/analytics.service";
import { parseApiError } from "@/utils/errorHandler";

const STALE_TIME = 60 * 1000;

const COMBINED_SOURCE = { historical: true, operational: true };

export const analyticsKeys = {
  all: ["analytics"],
  summary: (params) => [
    ...analyticsKeys.all,
    "summary",
    sanitizeAnalyticsParams(params),
  ],
  salesTrend: (params) => [
    ...analyticsKeys.all,
    "sales-trend",
    sanitizeAnalyticsParams(params),
  ],
  orderStatus: (params) => [
    ...analyticsKeys.all,
    "order-status",
    sanitizeAnalyticsParams(params),
  ],
  dataQuality: (params) => [
    ...analyticsKeys.all,
    "data-quality",
    sanitizeAnalyticsParams(params),
  ],
};

function unwrapData(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {};
  }

  // Controller backend membungkus response dengan { status, message, data }.
  // Objek hasil normalisasi (placeholder) tidak dibungkus lagi.
  if (
    payload.data &&
    typeof payload.data === "object" &&
    !Array.isArray(payload.data)
  ) {
    return payload.data;
  }

  return payload;
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") return 0;
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function toText(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function normalizeSource(source) {
  if (!source || typeof source !== "object") {
    return { ...COMBINED_SOURCE };
  }
  return {
    historical: Boolean(source.historical),
    operational: Boolean(source.operational),
  };
}

function normalizeTrendPoint(point) {
  if (!point || typeof point !== "object") return null;
  return {
    period: toText(point.period),
    order_count: toNumber(point.order_count),
    verified_revenue: toNumber(point.verified_revenue),
  };
}

function normalizeTrendList(value) {
  return toArray(value).map(normalizeTrendPoint).filter(Boolean);
}

function normalizeStatusItem(item) {
  if (!item || typeof item !== "object") return null;
  return {
    status: toText(item.status),
    count: toNumber(item.count),
  };
}

function normalizeStatusList(value) {
  const items = toArray(value).map(normalizeStatusItem).filter(Boolean);
  if (items.length === 0) {
    return WORK_STATUSES.map((status) => ({ status, count: 0 }));
  }

  const rank = (status) => {
    const index = WORK_STATUSES.indexOf(status);
    return index === -1 ? WORK_STATUSES.length : index;
  };
  return [...items].sort((a, b) => rank(a.status) - rank(b.status));
}

function normalizeExcludedRecord(record) {
  if (!record || typeof record !== "object") return null;
  return {
    id: record.id ?? null,
    source_reference: toText(record.source_reference),
    transaction_date: toText(record.transaction_date),
    customer_name: toText(record.customer_name),
    total_amount: toNumber(record.total_amount),
    raw_flag_data: toText(record.raw_flag_data),
    anomaly_note: toText(record.anomaly_note),
  };
}

function normalizeAnomalyBreakdown(value) {
  return toArray(value)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const flag = toText(item.flag);
      if (!flag) return null;
      return { flag, count: toNumber(item.count) };
    })
    .filter(Boolean);
}

function normalizeHistoricalKpi(value) {
  const kpi = value && typeof value === "object" ? value : {};
  return {
    total_orders: toNumber(kpi.total_orders),
    total_quantity: toNumber(kpi.total_quantity),
    recorded_revenue: toNumber(kpi.recorded_revenue),
    validated_revenue: toNumber(kpi.validated_revenue),
    verified_records_count: toNumber(kpi.verified_records_count),
    unverified_records_count: toNumber(kpi.unverified_records_count),
    unique_customers: toNumber(kpi.unique_customers),
  };
}

function normalizeHistoricalInsights(value) {
  const insights = value && typeof value === "object" ? value : {};

  const normalizeMonthlyPoint = (point) => {
    if (!point || typeof point !== "object") return null;
    return {
      period: toText(point.period),
      order_count: toNumber(point.order_count),
      total_quantity: toNumber(point.total_quantity),
      recorded_revenue: toNumber(point.recorded_revenue),
      verified_order_count: toNumber(point.verified_order_count),
      verified_revenue: toNumber(point.verified_revenue),
    };
  };

  const normalizeServicePoint = (point) => {
    if (!point || typeof point !== "object") return null;
    return {
      service_type: toText(point.service_type),
      order_count: toNumber(point.order_count),
      total_quantity: toNumber(point.total_quantity),
      recorded_revenue: toNumber(point.recorded_revenue),
      verified_revenue: toNumber(point.verified_revenue),
    };
  };

  const normalizePaymentPoint = (point) => {
    if (!point || typeof point !== "object") return null;
    return {
      status: toText(point.status),
      count: toNumber(point.count),
      total_amount: toNumber(point.total_amount),
    };
  };

  return {
    monthly_trend: toArray(insights.monthly_trend)
      .map(normalizeMonthlyPoint)
      .filter(Boolean),
    service_distribution: toArray(insights.service_distribution)
      .map(normalizeServicePoint)
      .filter(Boolean),
    payment_status_distribution: toArray(insights.payment_status_distribution)
      .map(normalizePaymentPoint)
      .filter(Boolean),
  };
}

function normalizeOperationalInsights(value) {
  const insights = value && typeof value === "object" ? value : {};
  return {
    payment_status_distribution: toArray(insights.payment_status_distribution)
      .map((point) => {
        if (!point || typeof point !== "object") return null;
        return {
          status: toText(point.status),
          count: toNumber(point.count),
          total_amount: toNumber(point.total_amount),
        };
      })
      .filter(Boolean),
  };
}

function normalizeSummary(payload) {
  const data = unwrapData(payload);
  const kpi = data.kpi && typeof data.kpi === "object" ? data.kpi : {};
  const quality =
    data.data_quality && typeof data.data_quality === "object"
      ? data.data_quality
      : {};

  return {
    source: normalizeSource(data.source),
    kpi: {
      total_orders: toNumber(kpi.total_orders),
      total_order_value: toNumber(kpi.total_order_value),
      payment_received: toNumber(kpi.payment_received),
      outstanding_payment: toNumber(kpi.outstanding_payment),
      active_orders: toNumber(kpi.active_orders),
      completed_orders: toNumber(kpi.completed_orders),
      validated_historical_revenue: toNumber(kpi.validated_historical_revenue),
      unverified_records_count: toNumber(kpi.unverified_records_count),
    },
    historical_kpi: normalizeHistoricalKpi(data.historical_kpi),
    historical_insights: normalizeHistoricalInsights(data.historical_insights),
    operational_insights: normalizeOperationalInsights(data.operational_insights),
    operational_data_quality: normalizeDataQuality(data.operational_data_quality),
    historical_sales_trend: normalizeTrendList(data.historical_sales_trend),
    operational_sales_trend: normalizeTrendList(data.operational_sales_trend),
    status_breakdown: normalizeStatusList(data.status_breakdown),
    data_quality: {
      unverified_records_count: toNumber(quality.unverified_records_count),
      note: toText(quality.note),
    },
  };
}

function normalizeSalesTrend(payload) {
  const data = unwrapData(payload);
  return {
    source: normalizeSource(data.source),
    period: toText(data.period, "month"),
    historical_sales_trend: normalizeTrendList(data.historical_sales_trend),
    operational_sales_trend: normalizeTrendList(data.operational_sales_trend),
  };
}

function normalizeOrderStatus(payload) {
  const data = unwrapData(payload);
  return {
    source: normalizeSource(data.source),
    data: normalizeStatusList(data.data),
  };
}

function normalizeDataQuality(payload) {
  const data = unwrapData(payload);
  return {
    total_records: toNumber(data.total_records),
    verified_records_count: toNumber(data.verified_records_count),
    unverified_records_count: toNumber(data.unverified_records_count),
    excluded_records: toArray(data.excluded_records)
      .map(normalizeExcludedRecord)
      .filter(Boolean),
    anomaly_breakdown: normalizeAnomalyBreakdown(data.anomaly_breakdown),
    note: toText(data.note),
  };
}

const EMPTY_SUMMARY = normalizeSummary(null);
const EMPTY_SALES_TREND = normalizeSalesTrend(null);
const EMPTY_ORDER_STATUS = normalizeOrderStatus(null);
const EMPTY_DATA_QUALITY = normalizeDataQuality(null);

function useAnalyticsQuery({ keyOf, fetcher, placeholderData }, params = {}) {
  const normalized = sanitizeAnalyticsParams(params);

  return useQuery({
    queryKey: keyOf(normalized),
    queryFn: async () => fetcher(normalized),
    staleTime: STALE_TIME,
    placeholderData,
  });
}

/**
 * Ringkasan KPI + ringkasan tren/status/kualitas data.
 * Fallback: seluruh angka 0 dan array kosong/STATUS default.
 */
export function useAnalyticsSummary(params = {}) {
  return useAnalyticsQuery({
    keyOf: analyticsKeys.summary,
    fetcher: async (normalized) => normalizeSummary(await getAnalyticsSummary(normalized)),
    placeholderData: EMPTY_SUMMARY,
  }, params);
}

/** Tren penjualan: dua seri tetap terpisah sesuai definisi metrik backend. */
export function useSalesTrend(params = {}) {
  return useAnalyticsQuery({
    keyOf: analyticsKeys.salesTrend,
    fetcher: async (normalized) => normalizeSalesTrend(await getSalesTrend(normalized)),
    placeholderData: EMPTY_SALES_TREND,
  }, params);
}

/** Distribusi pesanan berdasarkan status pengerjaan operasional. */
export function useOrderStatus(params = {}) {
  return useAnalyticsQuery({
    keyOf: analyticsKeys.orderStatus,
    fetcher: async (normalized) =>
      normalizeOrderStatus(await getOrderStatusDistribution(normalized)),
    placeholderData: EMPTY_ORDER_STATUS,
  }, params);
}

/** Kualitas data historis DS + contoh record yang dikecualikan. */
export function useDataQuality(params = {}) {
  return useAnalyticsQuery({
    keyOf: analyticsKeys.dataQuality,
    fetcher: async (normalized) => normalizeDataQuality(await getDataQuality(normalized)),
    placeholderData: EMPTY_DATA_QUALITY,
  }, params);
}

/**
 * Mutasi unduh export analytics (CSV/XLSX).
 * Membuat object URL sementara, memicu unduhan, lalu membersihkannya.
 */
export function useExportAnalytics() {
  return useMutation({
    mutationFn: (params) => exportAnalyticsData(params),
    onSuccess: ({ blob, filename }, variables) => {
      if (typeof window === "undefined" || !blob) return;

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename || "sevenluck-sales.csv";
      link.rel = "noopener";
      link.style.display = "none";

      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      }

      const formatLabel = variables?.format === "xlsx" ? "Excel" : "CSV";
      toast.success(`Export ${formatLabel} berhasil diunduh.`);
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });
}

function unwrapMutationData(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return {};
  if (payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)) {
    return payload.data;
  }
  return payload;
}

/**
 * Mutasi import data historis (CSV/XLSX) untuk superadmin.
 * Setelah sukses, invalidate query analytics agar dashboard ikut ter-update.
 */
export function useImportAnalytics() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file) => importAnalyticsData(file),
    onSuccess: (payload) => {
      const data = unwrapMutationData(payload);
      const total = toNumber(data.total_rows);
      const verified = toNumber(data.verified_rows);
      const unverified = toNumber(data.unverified_rows);

      toast.success(
        `Import berhasil: ${total} baris diproses (${verified} verified, ${unverified} unverified).`
      );
      queryClient.invalidateQueries({ queryKey: analyticsKeys.all });
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });
}
