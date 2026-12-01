const MS_PER_DAY = 24 * 60 * 60 * 1000

function toNumber(amount) {
  if (amount === null || amount === undefined || amount === '') return 0
  const numeric = Number(String(amount).replace(/[^\d]/g, ''))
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
