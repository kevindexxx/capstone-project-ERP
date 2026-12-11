import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  RefreshCw,
  Search,
  ShoppingBag,
  UserRound,
  Wallet,
  X,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrdersList } from "@/hooks/useOrders";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatDate, formatRupiah } from "@/utils/formatters";
import { getOrderCode, getOrderId } from "@/utils/orderList";

const PICKER_LIMIT = 100;
const SEARCH_DEBOUNCE_MS = 400;

function PickerSkeleton() {
  return (
    <div className="space-y-2.5" aria-label="Memuat daftar pesanan">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="space-y-2 rounded-lg border border-slate-200/70 bg-white p-3"
        >
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <Skeleton className="h-3.5 w-40" />
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3.5 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Modal pemilih pesanan aktif (Belum Bayar / DP) sebelum mencatat pembayaran.
 * Backend `GET /orders` mendukung `search`, `payment_status`, dan `limit`,
 * jadi pencarian & filter status dilakukan di server.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {(order: object) => void} [props.onSelect]
 */
export function OrderPickerModal({ open, onOpenChange, onSelect }) {
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);
  const search = debouncedSearch.trim();

  const baseParams = {
    page: 1,
    limit: PICKER_LIMIT,
    sort: "order_date_desc",
    ...(search ? { search } : {}),
  };

  const unpaidQuery = useOrdersList(
    { ...baseParams, payment_status: "Belum Bayar" },
    { enabled: open },
  );
  const dpQuery = useOrdersList(
    { ...baseParams, payment_status: "DP" },
    { enabled: open },
  );

  const isLoading = unpaidQuery.isLoading || dpQuery.isLoading;
  const isFetching = unpaidQuery.isFetching || dpQuery.isFetching;
  const isError = unpaidQuery.isError || dpQuery.isError;
  const error = unpaidQuery.isError
    ? parseApiError(unpaidQuery.error)
    : dpQuery.isError
      ? parseApiError(dpQuery.error)
      : null;

  const orders = useMemo(() => {
    const merged = [
      ...(Array.isArray(unpaidQuery.data?.data) ? unpaidQuery.data.data : []),
      ...(Array.isArray(dpQuery.data?.data) ? dpQuery.data.data : []),
    ];
    const seen = new Set();

    return merged
      .filter((order) => {
        if (!order || order.payment_status === "Lunas") return false;
        const id = getOrderId(order);
        if (!id || seen.has(String(id))) return false;
        seen.add(String(id));
        return true;
      })
      .sort((a, b) =>
        String(b?.order_date ?? "").localeCompare(String(a?.order_date ?? "")),
      );
  }, [unpaidQuery.data, dpQuery.data]);

  const truncated =
    Number(unpaidQuery.data?.meta?.total) > PICKER_LIMIT ||
    Number(dpQuery.data?.meta?.total) > PICKER_LIMIT;

  const handleRetry = () => {
    unpaidQuery.refetch();
    dpQuery.refetch();
  };

  const handleSelect = (order) => {
    onSelect?.(order);
    onOpenChange?.(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl flex-col gap-0 overflow-hidden rounded-xl border-slate-200/80 bg-card p-0 shadow-lg sm:max-w-xl">
        <DialogHeader className="space-y-2 border-b border-slate-200/70 px-5 py-5 pr-12 text-left sm:px-6">
          <DialogTitle className="flex items-start gap-2.5 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 p-1.5 text-neutral-700">
              <ShoppingBag className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 break-words">
              Pilih Pesanan untuk Pembayaran
            </span>
          </DialogTitle>
          <DialogDescription className="text-left text-sm leading-relaxed text-slate-500">
            Hanya pesanan berstatus <span className="font-medium">Belum Bayar</span>{" "}
            atau <span className="font-medium">DP</span> yang ditampilkan.
            Pesanan lunas tidak dapat dicatat pembayaran baru.
          </DialogDescription>
        </DialogHeader>

        <div className="border-b border-slate-200/70 px-5 py-3.5 sm:px-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Cari pesanan"
              placeholder="Cari kode pesanan atau nama pelanggan..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="h-10 bg-white pl-9 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {isLoading ? (
            <PickerSkeleton />
          ) : isError ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-lg border border-rose-200/80 bg-rose-50/60 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-xs leading-relaxed text-rose-800">
                {error?.message}
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 shrink-0 border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                onClick={handleRetry}
                disabled={isFetching}
              >
                <RefreshCw
                  className={isFetching ? "size-3.5 animate-spin" : "size-3.5"}
                  aria-hidden="true"
                />
                Coba Lagi
              </Button>
            </div>
          ) : orders.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="Tidak ada pesanan yang bisa dibayar"
              description={
                search
                  ? "Tidak ada pesanan Belum Bayar/DP yang cocok dengan pencarian Anda."
                  : "Semua pesanan aktif sudah lunas atau belum ada pesanan yang dapat dicatat pembayarannya."
              }
              action={
                search ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 w-full sm:w-auto"
                    onClick={() => setSearchInput("")}
                  >
                    <X aria-hidden="true" />
                    Hapus Pencarian
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 w-full sm:w-auto"
                    onClick={handleRetry}
                    disabled={isFetching}
                  >
                    <RefreshCw
                      className={cn("size-3.5", isFetching && "animate-spin")}
                      aria-hidden="true"
                    />
                    Muat Ulang
                  </Button>
                )
              }
              className="px-4 py-10"
            />
          ) : (
            <div className="space-y-2">
              {orders.map((order) => {
                const id = getOrderId(order);
                const orderCode = getOrderCode(order);
                const customerName =
                  order?.customer_name?.trim?.() || "Tanpa nama";
                const paidAmount = Number(order?.paid_amount) || 0;

                return (
                  <button
                    key={id ?? orderCode}
                    type="button"
                    onClick={() => handleSelect(order)}
                    className="group w-full rounded-lg border border-slate-200/80 bg-white px-3 py-3 text-left shadow-xs transition-colors hover:border-neutral-300 hover:bg-neutral-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono-num truncate text-[13px] font-semibold text-neutral-800">
                          {orderCode}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                          <UserRound
                            className="size-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{customerName}</span>
                        </p>
                      </div>
                      <StatusBadge
                        type="payment_order"
                        status={order?.payment_status}
                        className="shrink-0 px-2 py-0 text-[10px] leading-5"
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-100 pt-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                        <CalendarDays
                          className="size-3 shrink-0"
                          aria-hidden="true"
                        />
                        {formatDate(order?.order_date)}
                      </span>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        Dibayar{" "}
                        <span className="font-semibold text-slate-700">
                          {formatRupiah(paidAmount)}
                        </span>
                      </span>
                      <span className="font-mono-num text-xs font-semibold text-slate-900">
                        {formatRupiah(order?.total_amount)}
                      </span>
                    </div>

                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-neutral-700 group-hover:text-neutral-900">
                      Pilih pesanan ini
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}

              {truncated && (
                <p className="px-1 pt-1 text-[11px] leading-relaxed text-amber-700">
                  Menampilkan maksimal {PICKER_LIMIT} pesanan terbaru per
                  status. Gunakan pencarian untuk mempersempit pilihan.
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-slate-200/70 bg-slate-50/50 px-5 py-4 sm:px-6">
          <Button
            type="button"
            variant="outline"
            className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
            onClick={() => onOpenChange?.(false)}
          >
            Batal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default OrderPickerModal;
