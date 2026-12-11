import { useQuery } from "@tanstack/react-query";

import { getOrderInvoice } from "@/services/invoices.service";
import { parseApiError } from "@/utils/errorHandler";

export const invoiceKeys = {
  all: ["invoices"],
  detail: (orderId) => [...invoiceKeys.all, "detail", String(orderId)],
};

function isNotFoundError(error) {
  return error?.response?.status === 404;
}

/**
 * GET /orders/:id/invoice
 *
 * 404 diperlakukan sebagai kondisi final (tidak di-retry) karena pesanan
 * memang tidak ada / sudah dinonaktifkan. Halaman dapat memakai
 * `isNotFound` dan `notFoundMessage` untuk menampilkan empty state tanpa
 * toast error global.
 */
export function useOrderInvoice(orderId) {
  const query = useQuery({
    queryKey: invoiceKeys.detail(orderId),
    queryFn: () => getOrderInvoice(orderId),
    enabled: Boolean(orderId),
    retry: (failureCount, error) => {
      if (isNotFoundError(error)) return false;
      return failureCount < 2;
    },
  });

  const notFound = isNotFoundError(query.error);

  return {
    ...query,
    isNotFound: notFound,
    notFoundMessage: notFound
      ? parseApiError(query.error).message
      : null,
  };
}
