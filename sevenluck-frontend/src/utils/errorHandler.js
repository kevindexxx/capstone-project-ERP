const STATUS_MESSAGES = {
  400: 'Permintaan tidak valid. Periksa kembali data yang Anda kirim.',
  401: 'Sesi Anda telah berakhir. Silakan login kembali.',
  403: 'Anda tidak memiliki akses untuk melakukan ini.',
  404: 'Data yang Anda cari tidak ditemukan.',
  409: 'Data dengan nilai yang sama sudah ada.',
  422: 'Aturan bisnis tidak terpenuhi. Periksa kembali input Anda.',
  500: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
  503: 'Layanan sedang tidak tersedia. Silakan coba beberapa saat lagi.'
}

const STATUS_CODES = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'BUSINESS_RULE_VIOLATION',
  500: 'INTERNAL_SERVER_ERROR',
  503: 'SERVICE_UNAVAILABLE'
}

const NETWORK_MESSAGE = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'
const TIMEOUT_MESSAGE = 'Server terlalu lama merespons. Silakan coba lagi.'
const UNKNOWN_MESSAGE = 'Terjadi kesalahan. Silakan coba lagi.'

function toFieldErrors(errors) {
  if (!Array.isArray(errors)) return {}

  return errors.reduce((result, item) => {
    if (!item || !item.field) return result
    result[item.field] = item.message || 'Nilai tidak valid.'
    return result
  }, {})
}

/**
 * Menyeragamkan semua bentuk error (Axios / Joi / error biasa) menjadi:
 * { message, code, fieldErrors, status }
 */
export function parseApiError(error) {
  const status = error?.response?.status || 0
  const data = error?.response?.data || {}

  if (!status) {
    const isTimeout =
      error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message || '')

    return {
      message: isTimeout ? TIMEOUT_MESSAGE : NETWORK_MESSAGE,
      code: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      fieldErrors: {},
      status: 0
    }
  }

  const code =
    data.code || STATUS_CODES[status] || 'UNKNOWN_ERROR'
  const message =
    data.message || STATUS_MESSAGES[status] || UNKNOWN_MESSAGE

  return {
    message,
    code,
    fieldErrors: toFieldErrors(data.errors),
    status
  }
}

export default parseApiError
