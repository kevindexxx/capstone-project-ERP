import api, { clearAuthToken } from "@/services/api";

export async function login(credentials) {
  const response = await api.post("/auth/login", credentials);
  return response.data;
}

export async function logout() {
  try {
    const response = await api.post("/auth/logout");
    return response.data;
  } finally {
    // Backend JWT bersifat stateless: 204 tanpa body, token wajib dihapus frontend.
    clearAuthToken();
  }
}

export async function getMe() {
  const response = await api.get("/auth/me");
  return response.data;
}

export async function forgotPassword(payload) {
  const response = await api.post("/auth/forgot-password", payload);
  return response.data;
}

export async function resetPassword(payload) {
  const response = await api.post("/auth/reset-password", payload);
  return response.data;
}

export const authService = {
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
};

export default authService;
