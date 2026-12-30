import api from "@/services/api";

export function sanitizeFinanceParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      if (value === undefined || value === null) return false;
      if (typeof value === "string" && value.trim() === "") return false;
      return true;
    })
  );
}

export async function getFinanceSummary(params) {
  const response = await api.get("/finance/summary", {
    params: sanitizeFinanceParams(params),
  });
  return response.data;
}

export async function getCashflowTrend(params) {
  const response = await api.get("/finance/cashflow-trend", {
    params: sanitizeFinanceParams(params),
  });
  return response.data;
}

export async function getOpeningBalance() {
  const response = await api.get("/finance/opening-balance");
  return response.data;
}

export async function setOpeningBalance(payload) {
  const response = await api.put("/finance/opening-balance", payload);
  return response.data;
}

export async function getExpenses(params) {
  const response = await api.get("/finance/expenses", {
    params: sanitizeFinanceParams(params),
  });
  return response.data;
}

export async function createExpense(payload) {
  const response = await api.post("/finance/expenses", payload);
  return response.data;
}

export async function updateExpense(id, payload) {
  const response = await api.put(`/finance/expenses/${id}`, payload);
  return response.data;
}

export async function deleteExpense(id) {
  const response = await api.delete(`/finance/expenses/${id}`);
  return response.data;
}

export const financeService = {
  getFinanceSummary,
  getCashflowTrend,
  getOpeningBalance,
  setOpeningBalance,
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};

export default financeService;
