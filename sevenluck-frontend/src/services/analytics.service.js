import api from "@/services/api";

/**
 * Bersihkan parameter sebelum dikirim ke backend.
 * Null/undefined/string kosong dihilangkan agar Joi tidak menolak query dan
 * helper date di repository tidak memfilter dengan nilai kosong.
 */
export function sanitizeAnalyticsParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      if (value === undefined || value === null) return false;
      if (typeof value === "string" && value.trim() === "") return false;
      return true;
    }),
  );
}

/**
 * GET /analytics/summary
 * Query didukung: start_date, end_date, source, period.
 */
export async function getAnalyticsSummary(params) {
  const response = await api.get("/analytics/summary", {
    params: sanitizeAnalyticsParams(params),
  });
  return response.data;
}

/** GET /analytics/sales-trend — dua seri: historis tervalidasi & operasional. */
export async function getSalesTrend(params) {
  const response = await api.get("/analytics/sales-trend", {
    params: sanitizeAnalyticsParams(params),
  });
  return response.data;
}

/** GET /analytics/order-status — distribusi status pengerjaan operasional. */
export async function getOrderStatusDistribution(params) {
  const response = await api.get("/analytics/order-status", {
    params: sanitizeAnalyticsParams(params),
  });
  return response.data;
}

/** GET /analytics/data-quality — kualitas data historis DS. */
export async function getDataQuality(params) {
  const response = await api.get("/analytics/data-quality", {
    params: sanitizeAnalyticsParams(params),
  });
  return response.data;
}

export const analyticsService = {
  getAnalyticsSummary,
  getSalesTrend,
  getOrderStatusDistribution,
  getDataQuality,
};

export default analyticsService;
