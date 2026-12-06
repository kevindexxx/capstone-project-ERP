import api from "@/services/api";

export const AI_EXTRACT_TIMEOUT_MS = 30000;
export const AI_RAW_TEXT_MIN_LENGTH = 10;
export const AI_RAW_TEXT_MAX_LENGTH = 10000;

/**
 * POST /api/v1/ai/extract-order
 * Payload backend (Joi): { raw_text: string (min 10, max 10000) }
 * Response sukses:
 * {
 *   status: "success",
 *   message: string,
 *   data: {
 *     ai_log_id: number,
 *     extracted_draft: {
 *       customer_name, customer_contact, customer_segment,
 *       items, deadline_date, missing_fields, needs_review
 *     },
 *     needs_review: boolean
 *   },
 *   meta: null
 * }
 *
 * Timeout di-override menjadi 30 detik agar pemrosesan LLM tidak terlalu cepat
 * terkena timeout default 15 detik pada instance `api`.
 *
 * @param {string} rawText - Teks percakapan WhatsApp pelanggan
 * @returns {Promise<object>}
 */
export async function extractOrderFromText(rawText) {
  const response = await api.post(
    "/ai/extract-order",
    { raw_text: rawText },
    { timeout: AI_EXTRACT_TIMEOUT_MS },
  );
  return response.data;
}

export const aiService = {
  extractOrderFromText,
};

export default aiService;
