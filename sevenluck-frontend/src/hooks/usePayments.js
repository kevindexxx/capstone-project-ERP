import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { invoiceKeys } from "@/hooks/useInvoice";
import { orderKeys } from "@/hooks/useOrders";
import {
  createOrderPayment,
  getAllPayments,
  getOrderPaymentSummary,
  getOrderPayments,
  getPaymentById,
  getPayments,
  updatePaymentStatus,
} from "@/services/payments.service";
import { parseApiError } from "@/utils/errorHandler";

export const paymentKeys = {
  all: ["payments"],
  lists: () => [...paymentKeys.all, "list"],
  list: (filters) => [...paymentKeys.lists(), filters ?? {}],
  detail: (id) => [...paymentKeys.all, "detail", String(id)],
  byOrder: (orderId) => [...paymentKeys.all, "order", String(orderId)],
  summary: (orderId) => [...paymentKeys.all, "summary", String(orderId)],
};

function getSuccessMessage(result, fallback) {
  return result?.message || fallback;
}

function notifyError(error) {
  toast.error(parseApiError(error).message);
}

/**
 * Pembayaran memengaruhi tiga domain cache:
 * - payments (list/detail/riwayat per pesanan)
 * - orders (ringkasan DP 50%, sisa tagihan, status pembayaran)
 * - invoices (total_paid/outstanding di preview invoice)
 */
function invalidatePaymentRelatedQueries(queryClient) {
  queryClient.invalidateQueries({ queryKey: paymentKeys.all });
  queryClient.invalidateQueries({ queryKey: orderKeys.all });
  queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
}

export function usePaymentsList(params = {}, options = {}) {
  return useQuery({
    ...options,
    queryKey: paymentKeys.list(params),
    queryFn: () => getPayments(params),
    placeholderData: keepPreviousData,
  });
}

/**
 * Versi "ambil semua" untuk filter yang belum didukung backend
 * (`search` / `payment_method`). Paginasi dilakukan di klien.
 */
export function useAllPayments(params = {}, options = {}) {
  return useQuery({
    ...options,
    queryKey: paymentKeys.list({ scope: "all", ...params }),
    queryFn: () => getAllPayments(params),
    placeholderData: keepPreviousData,
  });
}

export function usePaymentDetail(id) {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: () => getPaymentById(id),
    enabled: Boolean(id),
  });
}

export function useOrderPayments(orderId) {
  return useQuery({
    queryKey: paymentKeys.byOrder(orderId),
    queryFn: () => getOrderPayments(orderId),
    enabled: Boolean(orderId),
  });
}

export function useOrderPaymentSummary(orderId) {
  return useQuery({
    queryKey: paymentKeys.summary(orderId),
    queryFn: () => getOrderPaymentSummary(orderId),
    enabled: Boolean(orderId),
  });
}

/**
 * Variabel mutasi: { orderId, payload }
 * payload: { payment_type, amount, payment_date?, payment_method, notes? }
 */
export function useCreateOrderPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, payload }) => createOrderPayment(orderId, payload),
    onSuccess: (result) => {
      invalidatePaymentRelatedQueries(queryClient);
      toast.success(
        getSuccessMessage(
          result,
          "Transaksi pembayaran berhasil dicatat. Status awal: Pending.",
        ),
      );
    },
    onError: notifyError,
  });
}

/**
 * Variabel mutasi: { paymentId, payload }
 * payload: { payment_status, notes? }
 */
export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ paymentId, payload }) =>
      updatePaymentStatus(paymentId, payload),
    onSuccess: (result) => {
      invalidatePaymentRelatedQueries(queryClient);
      toast.success(
        getSuccessMessage(result, "Status pembayaran berhasil diperbarui."),
      );
    },
    onError: notifyError,
  });
}
