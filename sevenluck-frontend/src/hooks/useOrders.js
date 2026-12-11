import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createOrder,
  deleteOrder,
  getOrderById,
  getOrderHistory,
  getOrders,
  updateOrder,
  updateOrderStatus,
} from "@/services/orders.service";
import { parseApiError } from "@/utils/errorHandler";

export const orderKeys = {
  all: ["orders"],
  lists: () => [...orderKeys.all, "list"],
  list: (filters) => [...orderKeys.lists(), filters ?? {}],
  details: () => [...orderKeys.all, "detail"],
  // ID dinormalisasi ke string agar invalidasi dari respons detail (number)
  // tetap cocok dengan ID route (string) dan cache tidak tertinggal basi.
  detail: (id) => [...orderKeys.details(), String(id)],
  history: (id) => [...orderKeys.all, "history", String(id)],
};

function getSuccessMessage(result, fallback) {
  return result?.message || fallback;
}

function notifyError(error) {
  toast.error(parseApiError(error).message);
}

export function useOrdersList(params = {}, options = {}) {
  return useQuery({
    ...options,
    queryKey: orderKeys.list(params),
    queryFn: () => getOrders(params),
    placeholderData: keepPreviousData,
  });
}

export function useOrderDetail(id) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => getOrderById(id),
    enabled: Boolean(id),
  });
}

export function useOrderHistory(id) {
  return useQuery({
    queryKey: orderKeys.history(id),
    queryFn: () => getOrderHistory(id),
    enabled: Boolean(id),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      toast.success(getSuccessMessage(result, "Pesanan berhasil disimpan."));
    },
    onError: notifyError,
  });
}

export function useUpdateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => updateOrder(id, payload),
    onSuccess: (result, { id }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
      toast.success(getSuccessMessage(result, "Pesanan berhasil diperbarui."));
    },
    onError: notifyError,
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => updateOrderStatus(id, payload),
    onSuccess: (result, { id }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: orderKeys.history(id) });
      toast.success(
        getSuccessMessage(result, "Status pengerjaan berhasil diperbarui."),
      );
    },
    onError: notifyError,
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteOrder(id),
    onSuccess: (result, id) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.removeQueries({ queryKey: orderKeys.detail(id) });
      queryClient.removeQueries({ queryKey: orderKeys.history(id) });
      toast.success(
        getSuccessMessage(result, "Pesanan berhasil dinonaktifkan."),
      );
    },
    onError: notifyError,
  });
}
