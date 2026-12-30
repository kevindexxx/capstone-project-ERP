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
 * GET /users
 * Hanya tersedia untuk superadmin. Query yang didukung backend:
 * search, role. Response: { message, data: User[] }.
 */
export async function getUsers(params) {
  const response = await api.get("/users", {
    params: sanitizeParams(params),
  });
  return response.data;
}

/**
 * POST /users
 * Payload: { name, email, password, role }. Hanya superadmin.
 */
export async function createUser(payload) {
  const response = await api.post("/users", payload);
  return response.data;
}

/**
 * PATCH /users/:id
 * Payload parsial: { name?, role?, is_active? }. Hanya superadmin.
 */
export async function updateUser(id, payload) {
  const response = await api.patch(`/users/${id}`, payload);
  return response.data;
}

/**
 * PATCH /users/:id/reset-password
 * Payload: { new_password }. Hanya superadmin.
 */
export async function resetUserPassword(id, payload) {
  const response = await api.patch(`/users/${id}/reset-password`, payload);
  return response.data;
}

export const usersService = {
  getUsers,
  createUser,
  updateUser,
  resetUserPassword,
};

export default usersService;
