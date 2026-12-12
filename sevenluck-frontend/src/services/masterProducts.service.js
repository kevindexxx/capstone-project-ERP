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

/**
 * GET /master-products
 * Query yang didukung backend: search, include_inactive.
 * Response: { message, data: Product[] }.
 */
export async function getMasterProducts(params) {
  const response = await api.get("/master-products", {
    params: sanitizeParams(params),
  });
  return response.data;
}

/**
 * POST /master-products
 * Payload: { name, default_price?, category? }.
 * Backend akan mengaktifkan kembali produk nonaktif dengan nama yang sama.
 */
export async function createMasterProduct(payload) {
  const response = await api.post("/master-products", payload);
  return response.data;
}

/**
 * PUT /master-products/:id
 * Payload parsial: { name?, default_price?, category?, is_active? }.
 * Hanya superadmin.
 */
export async function updateMasterProduct(id, payload) {
  const response = await api.put(`/master-products/${id}`, payload);
  return response.data;
}

/**
 * DELETE /master-products/:id
 * Backend melakukan soft deactivate (is_active = false). Hanya superadmin.
 */
export async function deleteMasterProduct(id) {
  const response = await api.delete(`/master-products/${id}`);
  return response.data;
}

export const masterProductsService = {
  getMasterProducts,
  createMasterProduct,
  updateMasterProduct,
  deleteMasterProduct,
};

export default masterProductsService;
