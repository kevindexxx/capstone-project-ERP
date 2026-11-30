const CONFIRMED = 'Confirmed';

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function derivePaymentStatus(totalPaid, totalAmount) {
  const paid = round2(totalPaid);
  const total = round2(totalAmount);

  if (paid === 0) return 'Belum Bayar';
  if (paid < total) return 'DP';
  return 'Lunas';
}

function computePaymentSummary(order = {}, payments = []) {
  const totalAmount = round2(order.total_amount || 0);
  const totalPaid = round2(
    payments
      .filter((payment) => payment.payment_status === CONFIRMED)
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
  );

  const outstanding = round2(Math.max(totalAmount - totalPaid, 0));

  return {
    total_amount: totalAmount,
    total_paid: totalPaid,
    outstanding,
    payment_status: derivePaymentStatus(totalPaid, totalAmount)
  };
}

function computeOrderTotal(items = []) {
  return round2(
    items.reduce((total, item) => {
      const subtotal = round2(Number(item.quantity) * Number(item.unit_price));
      return total + subtotal;
    }, 0)
  );
}

function computeSubtotal(item) {
  return round2(Number(item.quantity) * Number(item.unit_price));
}

module.exports = {
  round2,
  derivePaymentStatus,
  computePaymentSummary,
  computeOrderTotal,
  computeSubtotal
};
