import api from "@/services/api";

function sanitizeParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      if (value === undefined || value === null) return false;
      if (typeof value === "string" && value.trim() === "") return false;
      return true;
    }),
  );
}

export async function getOrders(params) {
  const response = await api.get("/orders", {
    params: sanitizeParams(params),
  });
  return response.data;
}

export async function getOrderById(id) {
  const response = await api.get(`/orders/${id}`);
  return response.data;
}

export async function createOrder(payload) {
  const response = await api.post("/orders", payload);
  return response.data;
}

export async function updateOrder(id, payload) {
  const response = await api.put(`/orders/${id}`, payload);
  return response.data;
}

export async function updateOrderStatus(id, payload) {
  const response = await api.patch(`/orders/${id}/status`, payload);
  return response.data;
}

export async function getOrderHistory(id) {
  const response = await api.get(`/orders/${id}/history`);
  return response.data;
}

export async function deleteOrder(id) {
  const response = await api.delete(`/orders/${id}`);
  return response.data;
}

export const ordersService = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrder,
  updateOrderStatus,
  getOrderHistory,
  deleteOrder,
};

export default ordersService;
