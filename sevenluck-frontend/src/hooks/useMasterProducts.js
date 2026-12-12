import { useMemo } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { PRODUCT_TYPES } from "@/constants/orderOptions";
import {
  createMasterProduct,
  deleteMasterProduct,
  getMasterProducts,
  updateMasterProduct,
} from "@/services/masterProducts.service";
import { parseApiError } from "@/utils/errorHandler";

export const masterProductKeys = {
  all: ["master-products"],
  lists: () => [...masterProductKeys.all, "list"],
  list: (params) => [...masterProductKeys.lists(), params ?? {}],
};

/**
 * Preset lama tetap dipakai sebagai fallback agar form pesanan tidak pernah
 * kehilangan opsi ketika endpoint master produk sedang bermasalah.
 */
const FALLBACK_PRODUCTS = PRODUCT_TYPES.map((name, index) => ({
  id: `preset-${index}`,
  name,
  category: null,
  default_price: 0,
  is_active: true,
  is_fallback: true,
}));

function getSuccessMessage(result, fallback) {
  return result?.message || fallback;
}

function notifyError(error) {
  toast.error(parseApiError(error).message);
}

/**
 * @param {object} [params] - { search?, include_inactive? }
 * @param {object} [options] - opsi useQuery + `fallbackToDefaults` (default true).
 *   Set `fallbackToDefaults: false` pada halaman admin agar kegagalan request
 *   tetap terlihat sebagai ErrorState, bukan diam-diam memakai preset.
 */
export function useMasterProducts(params = {}, options = {}) {
  const { fallbackToDefaults = true, ...queryOptions } = options;

  const query = useQuery({
    queryKey: masterProductKeys.list(params),
    queryFn: () => getMasterProducts(params),
    staleTime: 60 * 1000,
    ...queryOptions,
  });

  const products = useMemo(() => {
    if (Array.isArray(query.data?.data)) return query.data.data;
    if (fallbackToDefaults && query.isError) return FALLBACK_PRODUCTS;
    return [];
  }, [fallbackToDefaults, query.data, query.isError]);

  return { ...query, products };
}

export function useCreateMasterProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMasterProduct,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: masterProductKeys.all });
      toast.success(
        getSuccessMessage(result, "Master produk berhasil disimpan."),
      );
    },
    onError: notifyError,
  });
}

export function useUpdateMasterProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => updateMasterProduct(id, payload),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: masterProductKeys.all });
      toast.success(
        getSuccessMessage(result, "Master produk berhasil diperbarui."),
      );
    },
    onError: notifyError,
  });
}

export function useDeleteMasterProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteMasterProduct(id),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: masterProductKeys.all });
      toast.success(
        getSuccessMessage(result, "Master produk berhasil dinonaktifkan."),
      );
    },
    onError: notifyError,
  });
}
