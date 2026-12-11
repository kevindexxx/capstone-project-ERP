import { useMutation } from "@tanstack/react-query";

import { extractOrderFromText } from "@/services/ai.service";
import { parseApiError } from "@/utils/errorHandler";

const UNAVAILABLE_STATUSES = new Set([502, 503, 504]);
const UNAVAILABLE_CODES = new Set([
  "NETWORK_ERROR",
  "TIMEOUT",
  "SERVICE_UNAVAILABLE",
  "AI_SERVICE_UNAVAILABLE",
  "AI_INVALID_RESPONSE",
]);

const FALLBACK_UNAVAILABLE_MESSAGE =
  "Layanan ekstraksi AI sedang tidak tersedia. Anda tetap dapat mengisi formulir pesanan secara manual.";

/**
 * Mengklasifikasikan error ekstraksi AI agar UI dapat membedakan kegagalan
 * layanan eksternal / timeout / jaringan dari kesalahan validasi input.
 *
 * `isServiceUnavailable` bernilai `true` pada HTTP 502/503/504, timeout
 * (`ECONNABORTED`), error jaringan (`status === 0`), atau kode layanan AI
 * tidak tersedia dari backend.
 *
 * @param {unknown} error
 * @returns {{
 *   message: string,
 *   code: string,
 *   fieldErrors: Record<string, string>,
 *   status: number,
 *   isServiceUnavailable: boolean,
 *   isTimeout: boolean,
 *   isNetworkError: boolean,
 *   isRateLimited: boolean,
 *   isValidationError: boolean
 * }}
 */
export function classifyAiExtractionError(error) {
  const parsed = parseApiError(error);
  const status = parsed.status;
  const isTimeout =
    error?.code === "ECONNABORTED" ||
    parsed.code === "TIMEOUT" ||
    /timeout/i.test(error?.message || "");
  const isNetworkError = status === 0 && !isTimeout;
  const isServiceUnavailable =
    UNAVAILABLE_STATUSES.has(status) ||
    UNAVAILABLE_CODES.has(parsed.code) ||
    isTimeout ||
    isNetworkError;
  const isRateLimited = status === 429;
  const isValidationError =
    status === 400 || parsed.code === "VALIDATION_ERROR";

  const message =
    isServiceUnavailable && !error?.response?.data?.message
      ? FALLBACK_UNAVAILABLE_MESSAGE
      : parsed.message;

  return {
    ...parsed,
    message,
    isServiceUnavailable,
    isTimeout,
    isNetworkError,
    isRateLimited,
    isValidationError,
  };
}

function resolveRawText(input) {
  if (typeof input === "string") return input;
  if (input && typeof input === "object") {
    if (typeof input.rawText === "string") return input.rawText;
    if (typeof input.raw_text === "string") return input.raw_text;
  }
  return "";
}

/**
 * Hook TanStack Query untuk mengekstrak teks percakapan WhatsApp menjadi
 * draft pesanan terstruktur melalui `POST /api/v1/ai/extract-order`.
 *
 * Error diperkaya dengan properti `isServiceUnavailable` (baik pada objek
 * error yang dilempar maupun pada nilai kembalian hook) agar UI dapat
 * menampilkan banner fallback ramah tanpa memblokir input form manual.
 *
 * @param {object} [options] - Opsi tambahan untuk `useMutation`
 */
export function useExtractOrderAi(options = {}) {
  const mutation = useMutation({
    ...options,
    mutationFn: async (input) => {
      try {
        return await extractOrderFromText(resolveRawText(input));
      } catch (error) {
        const classified = classifyAiExtractionError(error);
        if (error && typeof error === "object") {
          error.isServiceUnavailable = classified.isServiceUnavailable;
          error.isTimeout = classified.isTimeout;
          error.isNetworkError = classified.isNetworkError;
          error.isRateLimited = classified.isRateLimited;
          error.isValidationError = classified.isValidationError;
          error.classifiedError = classified;
        }
        throw error;
      }
    },
  });

  const errorDetails = mutation.error
    ? classifyAiExtractionError(mutation.error)
    : null;

  return {
    ...mutation,
    errorDetails,
    isServiceUnavailable: Boolean(errorDetails?.isServiceUnavailable),
    isTimeout: Boolean(errorDetails?.isTimeout),
    isNetworkError: Boolean(errorDetails?.isNetworkError),
    isRateLimited: Boolean(errorDetails?.isRateLimited),
    isValidationError: Boolean(errorDetails?.isValidationError),
  };
}

export default useExtractOrderAi;
