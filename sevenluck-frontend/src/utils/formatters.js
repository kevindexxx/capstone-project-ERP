const MS_PER_DAY = 24 * 60 * 60 * 1000

function toNumber(amount) {
  if (amount === null || amount === undefined || amount === '') return 0
  if (typeof amount === 'number') return Number.isFinite(amount) ? amount : 0

  const raw = String(amount).trim()
  // Nilai numerik polos (termasuk desimal, mis. "100000.50") dipertahankan
  // agar tidak kehilangan titik desimal. Format mata uang seperti
  // "Rp1.500.000" tetap dibersihkan menjadi angka bulat.
  if (/^-?\d+(\.\d+)?$/.test(raw)) {
    const numeric = Number(raw)
    return Number.isFinite(numeric) ? numeric : 0
  }

  const numeric = Number(raw.replace(/[^\d]/g, ''))
  return Number.isFinite(numeric) ? numeric : 0
}

function parseDate(value) {
  if (!value) return null

  const date = value instanceof Date
    ? new Date(value.getTime())
    : new Date(String(value).slice(0, 10) + 'T00:00:00')

  return Number.isNaN(date.getTime()) ? null : date
}

/** 1500000 / "Rp1.500.000" -> "Rp1.500.000" */
export function formatRupiah(amount) {
  const formatted = new Intl.NumberFormat('id-ID').format(Math.round(toNumber(amount)))
  return `Rp${formatted}`
}

/** "2026-11-30" -> "30 Nov 2026" */
export function formatDate(isoDate) {
  const date = parseDate(isoDate)
  if (!date) return '—'

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date)
}

/** ISO timestamp -> "2 Des 2026, 14.35 WIB" */
export function formatDateTimeWIB(value) {
  if (!value) return '—'

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  const formatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta'
  }).format(date)

  return `${formatted} WIB`
}

/**
 * Menurunkan nomor invoice dari kode pesanan, konsisten dengan backend.
 * "ORD-202611-0001" -> "INV-202611-0001".
 * Hanya untuk tampilan daftar; halaman preview tetap memakai invoice_number
 * asli dari GET /orders/:id/invoice.
 */
export function deriveInvoiceNumber(orderCode) {
  const code = typeof orderCode === 'string' ? orderCode.trim() : ''
  if (!code) return '—'

  return code.replace(/^ORD-/, 'INV-')
}

/** Date / ISO -> "YYYY-MM-DD" (untuk input type="date") */
export function formatDateInput(date) {
  const parsed = parseDate(date)
  if (!parsed) return ''

  const year = parsed.getFullYear()
  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

/** true jika belum Selesai dan deadline <= 2 hari lagi atau sudah lewat. */
export function isNearDeadline(deadlineDate, workStatus) {
  if (workStatus === 'Selesai') return false

  const deadline = parseDate(deadlineDate)
  if (!deadline) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  deadline.setHours(0, 0, 0, 0)

  const remainingDays = Math.ceil((deadline.getTime() - today.getTime()) / MS_PER_DAY)
  return remainingDays <= 2
}
