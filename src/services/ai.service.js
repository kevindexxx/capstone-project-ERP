const env = require('../config/environment');
const db = require('../config/database');
const aiRepository = require('../repositories/ai.repository');
const { aiExtractionOutputSchema } = require('../validators/ai.validator');
const AppError = require('../utils/AppError');

function safeErrorMessage(error) {
  if (error.name === 'AbortError') return 'Timeout saat memanggil layanan AI.';
  return String(error.message || 'Kesalahan tidak diketahui').slice(0, 300);
}

async function logFailed(message, latencyMs) {
  try {
    await aiRepository.createLog(db, {
      status: 'failed',
      errorMessage: message,
      latencyMs
    });
  } catch (logError) {
    console.error('[ai] Gagal menyimpan log kegagalan:', logError.message);
  }
}

async function callAiService(rawText) {
  const controller = new AbortController();
  const startedAt = Date.now();
  const timeout = setTimeout(() => controller.abort(), env.AI_TIMEOUT_MS);

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (env.AI_API_KEY) headers.Authorization = `Bearer ${env.AI_API_KEY}`;

    const response = await fetch(env.AI_SERVICE_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({ raw_text: rawText }),
      signal: controller.signal
    });

    if (!response.ok) {
      const message = `Layanan AI mengembalikan HTTP ${response.status}.`;
      await logFailed(message, Date.now() - startedAt);
      throw AppError.serviceUnavailable(
        'Layanan ekstraksi AI sedang tidak tersedia. Silakan masukkan pesanan secara manual.',
        'AI_SERVICE_UNAVAILABLE'
      );
    }

    const body = await response.json();
    const candidate = body && typeof body.data === 'object' && body.data !== null
      ? body.data
      : body;
    const modelUsed = body.model_used || body.model || null;

    const { error, value } = aiExtractionOutputSchema.validate(candidate, {
      abortEarly: false,
      stripUnknown: false,
      convert: true
    });

    if (error) {
      const message = 'Output AI tidak sesuai schema yang disepakati.';
      await logFailed(message, Date.now() - startedAt);
      throw AppError.serviceUnavailable(
        'Hasil ekstraksi AI tidak valid. Silakan masukkan pesanan secara manual.',
        'AI_INVALID_RESPONSE'
      );
    }

    const needsReview = value.needs_review || (value.missing_fields || []).length > 0;
    const log = await aiRepository.createLog(db, {
      extractedJson: value,
      modelUsed,
      status: needsReview ? 'partial' : 'success',
      latencyMs: Date.now() - startedAt
    });

    return {
      ai_log_id: Number(log.id),
      extracted_draft: value,
      needs_review: needsReview
    };
  } catch (error) {
    if (error instanceof AppError) throw error;

    const message = safeErrorMessage(error);
    await logFailed(message, Date.now() - startedAt);
    throw AppError.serviceUnavailable(
      'Layanan ekstraksi AI sedang tidak tersedia. Silakan masukkan pesanan secara manual.',
      'AI_SERVICE_UNAVAILABLE'
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function extractOrder(rawText) {
  if (!env.AI_SERVICE_URL) {
    await logFailed('AI_SERVICE_URL belum dikonfigurasi.', 0);
    throw AppError.serviceUnavailable(
      'Layanan ekstraksi AI belum dikonfigurasi. Silakan masukkan pesanan secara manual.',
      'AI_SERVICE_UNAVAILABLE'
    );
  }

  return callAiService(rawText);
}

async function listLogs(filters = {}) {
  const result = await aiRepository.findLogs(filters);
  return {
    items: result.rows.map((row) => ({
      ...row,
      id: Number(row.id),
      is_applied_to_order: Boolean(row.is_applied_to_order)
    })),
    meta: {
      page: filters.page,
      limit: filters.limit,
      total: result.total,
      total_pages: Math.ceil(result.total / filters.limit)
    }
  };
}

async function getLog(id) {
  const log = await aiRepository.findLogById(id);
  if (!log) throw AppError.notFound('Riwayat ekstraksi AI tidak ditemukan.');
  return { ...log, id: Number(log.id), is_applied_to_order: Boolean(log.is_applied_to_order) };
}

module.exports = {
  extractOrder,
  listLogs,
  getLog
};
