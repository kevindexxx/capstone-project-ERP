import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createExpense,
  deleteExpense,
  getCashflowTrend,
  getExpenses,
  getFinanceSummary,
  getOpeningBalance,
  sanitizeFinanceParams,
  setOpeningBalance,
  updateExpense,
} from "@/services/finance.service";
import { parseApiError } from "@/utils/errorHandler";

const STALE_TIME = 30 * 1000;

export const financeKeys = {
  all: ["finance"],
  summary: (params) => [...financeKeys.all, "summary", sanitizeFinanceParams(params)],
  trend: (params) => [...financeKeys.all, "trend", sanitizeFinanceParams(params)],
  openingBalance: () => [...financeKeys.all, "opening-balance"],
  expenses: (params) => [...financeKeys.all, "expenses", sanitizeFinanceParams(params)],
};

function unwrap(payload) {
  if (!payload || typeof payload !== "object") return {};
  if (payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)) {
    // but list endpoints return data as array; handle separately
    return payload.data;
  }
  return payload;
}

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function normalizeSummary(payload) {
  const data = unwrap(payload);
  const balance = data.balance || {};
  const period = data.period_summary || {};
  return {
    balance: {
      is_configured: Boolean(balance.is_configured),
      opening_balance: toNumber(balance.opening_balance),
      effective_date: balance.effective_date || null,
      cumulative_income_since_effective: toNumber(balance.cumulative_income_since_effective),
      cumulative_expense_since_effective: toNumber(balance.cumulative_expense_since_effective),
      current_balance: toNumber(balance.current_balance),
      updated_at: balance.updated_at || null,
    },
    period_summary: {
      start_date: period.start_date || null,
      end_date: period.end_date || null,
      sales_income: toNumber(period.sales_income),
      gross_order_value: toNumber(period.gross_order_value),
      total_expenses: toNumber(period.total_expenses),
      expense_count: toNumber(period.expense_count),
      net_profit: toNumber(period.net_profit),
      net_margin_percent: toNumber(period.net_margin_percent),
    },
  };
}

function normalizeTrend(payload) {
  const data = unwrap(payload);
  const trend = Array.isArray(data.trend) ? data.trend : [];
  const byCategory = Array.isArray(data.expense_by_category) ? data.expense_by_category : [];
  return {
    period: data.period || "day",
    trend: trend.map((p) => ({
      period: p.period,
      sales_income: toNumber(p.sales_income),
      total_expenses: toNumber(p.total_expenses),
      net_profit: toNumber(p.net_profit),
    })),
    expense_by_category: byCategory.map((c) => ({
      category: c.category || "Lainnya",
      count: toNumber(c.count),
      total_amount: toNumber(c.total_amount),
    })),
  };
}

function normalizeExpenses(payload) {
  const items = Array.isArray(payload?.data) ? payload.data : [];
  const meta = payload?.meta || {};
  return {
    items: items.map((row) => ({
      ...row,
      id: Number(row.id),
      amount: toNumber(row.amount),
    })),
    meta: {
      page: toNumber(meta.page) || 1,
      limit: toNumber(meta.limit) || 20,
      total: toNumber(meta.total),
      total_pages: toNumber(meta.total_pages) || 1,
    },
  };
}

export function useFinanceSummary(params = {}) {
  const normalized = sanitizeFinanceParams(params);
  return useQuery({
    queryKey: financeKeys.summary(normalized),
    queryFn: async () => normalizeSummary(await getFinanceSummary(normalized)),
    staleTime: STALE_TIME,
    placeholderData: normalizeSummary(null),
  });
}

export function useCashflowTrend(params = {}) {
  const normalized = sanitizeFinanceParams(params);
  return useQuery({
    queryKey: financeKeys.trend(normalized),
    queryFn: async () => normalizeTrend(await getCashflowTrend(normalized)),
    staleTime: STALE_TIME,
    placeholderData: normalizeTrend(null),
  });
}

export function useOpeningBalance() {
  return useQuery({
    queryKey: financeKeys.openingBalance(),
    queryFn: async () => {
      const res = await getOpeningBalance();
      const d = res?.data || {};
      return {
        is_configured: Boolean(d.is_configured),
        opening_balance: toNumber(d.opening_balance),
        effective_date: d.effective_date || null,
        notes: d.notes || "",
        updated_at: d.updated_at || null,
      };
    },
    staleTime: STALE_TIME,
  });
}

export function useExpenses(params = {}) {
  const normalized = sanitizeFinanceParams(params);
  return useQuery({
    queryKey: financeKeys.expenses(normalized),
    queryFn: async () => normalizeExpenses(await getExpenses(normalized)),
    staleTime: STALE_TIME,
    placeholderData: { items: [], meta: { page: 1, limit: 20, total: 0, total_pages: 1 } },
  });
}

function invalidateFinance(queryClient) {
  return queryClient.invalidateQueries({ queryKey: financeKeys.all });
}

export function useSetOpeningBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => setOpeningBalance(payload),
    onSuccess: (res) => {
      invalidateFinance(queryClient);
      toast.success(res?.message || "Saldo awal berhasil disimpan.");
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createExpense(payload),
    onSuccess: (res) => {
      invalidateFinance(queryClient);
      toast.success(res?.message || "Pengeluaran berhasil dicatat.");
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateExpense(id, payload),
    onSuccess: (res) => {
      invalidateFinance(queryClient);
      toast.success(res?.message || "Pengeluaran berhasil diperbarui.");
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteExpense(id),
    onSuccess: (res) => {
      invalidateFinance(queryClient);
      toast.success(res?.message || "Pengeluaran berhasil dihapus.");
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });
}
