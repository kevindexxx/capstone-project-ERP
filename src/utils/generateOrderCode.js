function toDate(date) {
  if (date instanceof Date) return date;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    throw new TypeError('Tanggal pesanan tidak valid.');
  }
  return parsed;
}

function generateOrderCode(sequence, date = new Date()) {
  const parsed = toDate(date);
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const suffix = String(sequence).padStart(4, '0');
  return `ORD-${year}${month}-${suffix}`;
}

function generateInvoiceNumber(orderCode) {
  return String(orderCode).replace(/^ORD-/, 'INV-');
}

module.exports = {
  generateOrderCode,
  generateInvoiceNumber
};
