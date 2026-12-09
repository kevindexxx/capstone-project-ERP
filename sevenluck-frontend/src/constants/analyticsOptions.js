/**
 * Opsi filter modul analytics (FR-05).
 *
 * Nilai `source` dan `period` WAJIB 100% sinkron dengan validator Joi backend:
 * `sevenluck-backend/src/validators/analytics.validator.js`.
 * Backend tidak mengenal `group_by`; `period` adalah granularitas bucket tren
 * (`day` | `week` | `month`), BUKAN preset rentang tanggal.
 */

export const PERIOD_PRESETS = [
  { value: "day", label: "Hari Ini", granularity: "day" },
  { value: "week", label: "Minggu Ini", granularity: "day" },
  { value: "month", label: "Bulan Ini", granularity: "day" },
  { value: "all_time", label: "Semua Waktu", granularity: "month" },
  { value: "custom", label: "Custom Range", granularity: "day" },
];

export const DEFAULT_PERIOD_PRESET = "month";

/**
 * Sumber data yang didukung backend. `combined` tetap menyajikan dua seri
 * terpisah (historis tervalidasi vs operasional), bukan penjumlahan langsung.
 */
export const DATA_SOURCES = [
  { value: "combined", label: "Gabungan" },
  { value: "operational", label: "Operasional ERP" },
  { value: "historical", label: "Data Historis DS" },
];

export const DEFAULT_DATA_SOURCE = "combined";

/** Palet grafik selaras dengan design system Sevenluck ERP. */
export const CHART_COLORS = {
  neutral: "#171717",
  emerald: "#10B981",
  amber: "#F59E0B",
  rose: "#E11D48",
  slate: "#64748B",
};

export const CHART_COLOR_LIST = Object.values(CHART_COLORS);

function pad(value) {
  return String(value).padStart(2, "0");
}

/** Format lokal YYYY-MM-DD (tidak memakai toISOString agar tidak bergeser UTC). */
export function toIsoDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function resolveReference(referenceDate) {
  return referenceDate instanceof Date && !Number.isNaN(referenceDate.getTime())
    ? referenceDate
    : new Date();
}

/** Granularitas tren yang dikirim sebagai query `period` ke backend. */
export function getPeriodGranularity(preset) {
  const match = PERIOD_PRESETS.find((option) => option.value === preset);
  return match?.granularity ?? "month";
}

/**
 * Hitung `start_date` / `end_date` untuk preset waktu relatif.
 * `all_time` dan `custom` sengaja mengembalikan null agar query dihilangkan
 * (backend memakai semua periode); `custom` diisi oleh UI.
 */
export function getPeriodDateRange(preset, referenceDate = new Date()) {
  const now = resolveReference(referenceDate);

  if (preset === "day") {
    const today = toIsoDate(now);
    return { start_date: today, end_date: today };
  }

  if (preset === "week") {
    // Senin sebagai awal minggu (lokal).
    const day = now.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const start = new Date(now);
    start.setDate(now.getDate() + mondayOffset);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    return {
      start_date: toIsoDate(start),
      end_date: toIsoDate(end),
    };
  }

  if (preset === "month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return {
      start_date: toIsoDate(start),
      end_date: toIsoDate(end),
    };
  }

  return { start_date: null, end_date: null };
}

/** Satu helper untuk membentuk query analytics dari preset + sumber data. */
export function buildAnalyticsParams({
  preset = DEFAULT_PERIOD_PRESET,
  source = DEFAULT_DATA_SOURCE,
  startDate,
  endDate,
  referenceDate = new Date(),
} = {}) {
  const range =
    preset === "custom"
      ? { start_date: startDate ?? null, end_date: endDate ?? null }
      : getPeriodDateRange(preset, referenceDate);

  return {
    ...range,
    source,
    period: getPeriodGranularity(preset),
  };
}
