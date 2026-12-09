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

function normalizeMockup(item, index = 0) {
  if (!item || typeof item !== "object") return null;

  const url = typeof item.url === "string" ? item.url : "";
  if (!url) return null;

  const sizeValue = Number(item.size);
  const filename =
    typeof item.filename === "string" && item.filename.trim()
      ? item.filename.trim()
      : `mockup-${index + 1}`;

  return {
    id: item.id ?? createLocalId(),
    url,
    filename,
    size: Number.isFinite(sizeValue) && sizeValue >= 0 ? sizeValue : 0,
    mime_type:
      typeof item.mime_type === "string" && item.mime_type
        ? item.mime_type
        : "image/*",
  };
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
    return {
      id: url,
      url,
      filename: decodeURIComponent(nameFromUrl),
      size: 0,
      mime_type: "image/*",
      isRemote: true,
    };
  }

  const normalized = normalizeMockup(value);
  if (!normalized) return null;

  const isLocalObjectUrl =
    typeof normalized.url === "string" && normalized.url.startsWith("blob:");
  return {
    ...normalized,
    isRemote: !isLocalObjectUrl,
  };
}

export function normalizeMockupList(values) {
  if (!Array.isArray(values)) return [];
  return values.map(normalizeMockupValue).filter(Boolean);
}

function buildLocalMockup(file) {
  return {
    id: createLocalId(),
    url: URL.createObjectURL(file),
    filename: file.name,
    size: file.size,
    mime_type: file.type || "image/*",
    isRemote: false,
  };
}

/**
 * Upload mockup desain baju.
 * - Mode local preview: simulasi 500ms, kembalikan objek identik kontrak backend.
 * - Mode API: POST /uploads/mockups multipart/form-data (field: files).
 *
 * @param {File[]} files
 * @returns {Promise<Array<{id: string|number, url: string, filename: string, size: number, mime_type: string}>>}
 */
export async function uploadMockupImages(files) {
  const selected = Array.from(files ?? []);
  if (selected.length === 0) return [];

  if (USE_LOCAL_MOCKUP_PREVIEW) {
    await delay(500);
    return selected.map(buildLocalMockup);
  }

  const formData = new FormData();
  selected.forEach((file) => {
    formData.append("files", file);
  });

  const response = await api.post("/uploads/mockups", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 30000,
  });

  const payload = response?.data;
  const items = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.data?.items)
      ? payload.data.items
      : Array.isArray(payload)
        ? payload
        : [];

  return items.map((item, index) => normalizeMockupValue(item, index)).filter(Boolean);
}

/**
 * Placeholder siap sambung ke backend.
 * - Mode local preview: tidak memanggil API.
 * - Mode API: DELETE /uploads/mockups/:id
 */
export async function deleteMockupImage(mockupId) {
  if (USE_LOCAL_MOCKUP_PREVIEW) return { success: true };

  if (mockupId === undefined || mockupId === null || mockupId === "") {
    return { success: true };
  }

  const response = await api.delete(`/uploads/mockups/${encodeURIComponent(mockupId)}`);
  return response?.data ?? { success: true };
}

export const uploadsService = {
  uploadMockupImages,
  deleteMockupImage,
  normalizeMockupList,
  normalizeMockupValue,
};

export default uploadsService;
