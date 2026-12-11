const env = require('../config/environment');
const ordersService = require('./orders.service');
const { generateInvoiceNumber } = require('../utils/generateOrderCode');

async function getInvoice(orderId) {
  const order = await ordersService.buildOrderDetail(orderId);

  return {
    invoice_number: generateInvoiceNumber(order.order_code),
    invoice_date: new Date().toISOString().slice(0, 10),
    order_code: order.order_code,
    deadline_date: order.deadline_date,
    business: {
      name: env.BUSINESS_NAME,
      contact: env.BUSINESS_CONTACT,
      address: env.BUSINESS_ADDRESS
    },
    customer: {
      name: order.customer_name,
      contact: order.customer_contact,
      segment: order.customer_segment
    },
    items: order.items.map((item) => ({
      product_type: item.product_type,
      material_source: item.material_source,
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal: item.subtotal,
      color: item.color,
      size_breakdown: item.size_breakdown,
      item_notes: item.item_notes
    })),
    payment: order.payment_summary,
    notes: order.notes,
    dynamic: true
  };
}

module.exports = {
  getInvoice
};
