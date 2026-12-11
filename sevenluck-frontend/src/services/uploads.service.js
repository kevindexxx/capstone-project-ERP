import api from "@/services/api";

/**
 * Flag integrasi sementara.
 * - false (default): mockup diproses lokal via URL.createObjectURL agar UI tetap
 *   bisa dipakai sebelum endpoint backend upload tersedia.
 * - true: gunakan endpoint backend POST /uploads/mockups (multipart/form-data).
 *
 * Set VITE_ENABLE_MOCKUP_API=true saat backend siap.
 */
export const USE_LOCAL_MOCKUP_PREVIEW =
  import.meta.env.VITE_ENABLE_MOCKUP_API !== "true";

export const MAX_MOCKUP_FILES = 5;
export const MAX_MOCKUP_SIZE_MB = 5;
export const MAX_MOCKUP_SIZE_BYTES = MAX_MOCKUP_SIZE_MB * 1024 * 1024;
export const ACCEPTED_MOCKUP_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];
export const ACCEPTED_MOCKUP_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export const PERSISTED_MOCKUP_URL_PATTERN = /^(https?:\/\/|\/uploads\/mockups\/)/i;

export function isPersistedMockupUrl(value) {
  if (typeof value !== "string") return false;
  const url = value.trim();
  if (!url || url.startsWith("blob:")) return false;
  return PERSISTED_MOCKUP_URL_PATTERN.test(url) || url.startsWith("/");
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function createLocalId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `local-mockup-${crypto.randomUUID()}`;
  }
  return `local-mockup-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Normalisasi nilai mockup dari sumber mana pun (string URL / objek API / objek lokal)
 * ke kontrak UI yang konsisten.
 */
export function normalizeMockupValue(value) {
  if (!value) return null;

  if (typeof value === "string") {
    const url = value.trim();
    if (!url) return null;
    const nameFromUrl = url.split("/").pop()?.split("?")[0] || "mockup";
    const isBlob = url.startsWith("blob:");
    return {
      id: url,
      url,
      filename: decodeURIComponent(nameFromUrl),
      size: 0,
      mime_type: "image/*",
      mimeType: "image/*",
      isRemote: !isBlob,
      isLocalPreview: isBlob,
    };
  }

  if (typeof value !== "object") return null;

  const url = String(value.url || value.path || value.file_url || "").trim();
  if (!url) return null;

  const sizeValue = Number(value.size ?? value.file_size);
  const filenameRaw =
    value.filename || value.original_name || value.name || url.split("/").pop()?.split("?")[0];
  const filename =
    typeof filenameRaw === "string" && filenameRaw.trim()
      ? filenameRaw.trim()
      : "mockup";

  const mimeType =
    (typeof value.mimeType === "string" && value.mimeType) ||
    (typeof value.mime_type === "string" && value.mime_type) ||
    (typeof value.mimetype === "string" && value.mimetype) ||
    "image/*";

  const isBlob = url.startsWith("blob:");

  return {
    id: value.id ?? value.file_id ?? createLocalId(),
    url,
    filename,
    size: Number.isFinite(sizeValue) && sizeValue >= 0 ? sizeValue : 0,
    mime_type: mimeType,
    mimeType,
    isRemote: !isBlob,
    isLocalPreview: Boolean(value.isLocalPreview) || isBlob,
  };
}

export function normalizeMockupList(values) {
  if (!Array.isArray(values)) return [];
  return values.map((item) => normalizeMockupValue(item)).filter(Boolean);
}

/**
 * Ambil hanya URL mockup yang valid untuk dipersist ke backend.
 * Menolak blob: URL dan nilai kosong.
 */
export function extractPersistedMockupUrls(value) {
  return normalizeMockupList(value)
    .map((item) => String(item?.url || "").trim())
    .filter((url) => isPersistedMockupUrl(url));
}

function buildLocalMockup(file) {
  return {
    id: createLocalId(),
    url: URL.createObjectURL(file),
    filename: file.name,
    size: file.size,
    mime_type: file.type || "image/*",
    mimeType: file.type || "image/*",
    isRemote: false,
    isLocalPreview: true,
  };
}

/**
 * Upload mockup desain baju.
 * - Mode local preview: simulasi singkat, kembalikan objek blob lokal.
 * - Mode API: POST /uploads/mockups multipart/form-data (field: files).
 *
 * @param {File[]} files
 * @returns {Promise<Array<{id: string|number, url: string, filename: string, size: number}>>}
 */
export async function uploadMockupImages(files) {
  const selected = Array.from(files ?? []);
  if (selected.length === 0) return [];

  if (USE_LOCAL_MOCKUP_PREVIEW) {
    await delay(450);
    return selected.map(buildLocalMockup);
  }

  const formData = new FormData();
  selected.forEach((file) => {
    // Nama field HARUS "files" agar sesuai multer backend.
    formData.append("files", file);
  });

  const response = await api.post("/uploads/mockups", formData, {
    // Override default JSON agar browser/Axios menyetel multipart boundary otomatis.
    headers: { "Content-Type": undefined },
    timeout: 30000,
  });

  const payload = response?.data;
  const items = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.data?.items)
      ? payload.data.items
      : Array.isArray(payload?.data?.files)
        ? payload.data.files
        : Array.isArray(payload?.data?.mockups)
          ? payload.data.mockups
          : Array.isArray(payload?.files)
            ? payload.files
            : Array.isArray(payload?.mockups)
              ? payload.mockups
              : Array.isArray(payload)
                ? payload
                : [];

  return normalizeMockupList(items);
}

/**
 * Hapus mockup yang sudah terunggah di server.
 * - Mode local preview: no-op.
 * - Mode API: DELETE /uploads/mockups/:id
 */
export async function deleteMockupImage(mockupId) {
  if (USE_LOCAL_MOCKUP_PREVIEW) return { success: true, local: true };

  if (mockupId === undefined || mockupId === null || mockupId === "") {
    return { success: false, skipped: true };
  }

  const response = await api.delete(`/uploads/mockups/${encodeURIComponent(mockupId)}`);
  return response?.data?.data ?? response?.data ?? { success: true };
}

export const uploadsService = {
  uploadMockupImages,
  deleteMockupImage,
  normalizeMockupList,
  normalizeMockupValue,
  isPersistedMockupUrl,
  extractPersistedMockupUrls,
};

export default uploadsService;
