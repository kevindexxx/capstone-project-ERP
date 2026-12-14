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

function pad(value) {
  return String(value).padStart(2, "0");
}

function getTodayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Ambil nama file dari header `Content-Disposition` (mendukung filename*). */
function getFilenameFromContentDisposition(header) {
  if (typeof header !== "string" || !header.trim()) return "";

  const encodedMatch = header.match(/filename\*\s*=\s*([^;]+)/i);
  if (encodedMatch) {
    const raw = encodedMatch[1].trim().replace(/^["']|["']$/g, "");
    const [, encodedValue] = raw.split("''");
    const value = encodedValue ?? raw;
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }

  const quotedMatch = header.match(/filename\s*=\s*"([^"]+)"/i);
  if (quotedMatch) return quotedMatch[1];

  const plainMatch = header.match(/filename\s*=\s*([^;]+)/i);
  return plainMatch ? plainMatch[1].trim() : "";
}

/**
 * Pastikan error yang dikirim server sebagai Blob (karena responseType blob)
 * diubah kembali menjadi JSON agar `parseApiError` dapat membaca pesannya.
 */
async function normalizeBlobError(error) {
  const data = error?.response?.data;
  if (typeof Blob === "undefined" || !(data instanceof Blob)) return;

  try {
    const text = await data.text();
    error.response.data = JSON.parse(text);
  } catch {
    // Bukan JSON (mis. HTML error page); biarkan Blob agar tetap ditangani.
  }
}

/**
 * GET /analytics/export — unduh CSV/XLSX (khusus superadmin).
 * Mengembalikan `{ blob, filename }` agar hook dapat memicu unduhan.
 */
export async function exportAnalyticsData({
  start_date,
  end_date,
  source,
  format = "csv",
} = {}) {
  const normalizedFormat = format === "xlsx" ? "xlsx" : "csv";
  const params = sanitizeAnalyticsParams({
    start_date,
    end_date,
    source,
    format: normalizedFormat,
  });

  try {
    const response = await api.get("/analytics/export", {
      params,
      responseType: "blob",
      timeout: 30000,
    });

    const filename =
      getFilenameFromContentDisposition(response.headers?.["content-disposition"]) ||
      `sevenluck-sales-${source || "combined"}-${getTodayIsoDate()}.${normalizedFormat}`;

    return { blob: response.data, filename };
  } catch (error) {
    await normalizeBlobError(error);
    throw error;
  }
}

/**
 * POST /analytics/import — import data historis CSV/XLSX (khusus superadmin).
 * Body: multipart/form-data dengan field `file`.
 */
export async function importAnalyticsData(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/analytics/import", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000,
  });
  return response.data;
}

export const analyticsService = {
  getAnalyticsSummary,
  getSalesTrend,
  getOrderStatusDistribution,
  getDataQuality,
  exportAnalyticsData,
  importAnalyticsData,
};

export default analyticsService;
