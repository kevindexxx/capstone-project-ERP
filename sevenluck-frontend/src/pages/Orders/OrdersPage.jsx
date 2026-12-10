import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpDown,
  ClipboardList,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  ShoppingCart,
  Store,
  Wallet,
  X,
} from "lucide-react";

import { OrdersMobileList } from "@/components/tables/OrdersMobileList";
import { OrdersTable } from "@/components/tables/OrdersTable";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEFAULT_ORDER_SORT,
  ORDER_CHANNELS,
  ORDER_SORT_OPTIONS,
  PAYMENT_ORDER_STATUSES,
  WORK_STATUSES,
} from "@/constants/orderOptions";
import { useDebounce } from "@/hooks/useDebounce";
import { useDeleteOrder, useOrdersList } from "@/hooks/useOrders";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { getOrderCode, getOrderId } from "@/utils/orderList";

const PAGE_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 400;

const ALL_VALUE = "all";

function FilterSelect({
  ariaLabel,
  value,
  onChange,
  options,
  allLabel,
  icon: Icon,
}) {
  return (
    <div className="relative min-w-0">
      {Icon && (
        <Icon
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
          aria-hidden="true"
        />
      )}
      <Select
        value={value || ALL_VALUE}
        onValueChange={(next) => onChange(next === ALL_VALUE ? "" : next)}
      >
        <SelectTrigger
          aria-label={ariaLabel}
          className={cn("h-10 w-full bg-white", Icon && "pl-9")}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>{allLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const workStatus = searchParams.get("work_status") ?? "";
  const paymentStatus = searchParams.get("payment_status") ?? "";
  const orderChannel = searchParams.get("order_channel") ?? "";
  const startDate = searchParams.get("start_date") ?? "";
  const endDate = searchParams.get("end_date") ?? "";
  const sortParam = searchParams.get("sort") ?? "";
  const requestedPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
  );
  const sort = ORDER_SORT_OPTIONS.some((option) => option.value === sortParam)
    ? sortParam
    : DEFAULT_ORDER_SORT;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);
  const deleteOrderMutation = useDeleteOrder();

  // Sinkronkan input lokal saat URL berubah (back/forward atau reset filter).
  useEffect(() => {
    setSearchInput((current) => (current === urlSearch ? current : urlSearch));
  }, [urlSearch]);

  // Commit pencarian yang sudah di-debounce ke URL + reset halaman ke 1.
  // Guard `debouncedSearch === searchInput` mencegah nilai lama ditulis ulang
  // saat pengguna menekan clear/reset sebelum timer debounce selesai.
  useEffect(() => {
    if (debouncedSearch !== searchInput) return;

    const nextSearch = debouncedSearch.trim();
    if (urlSearch === nextSearch) return;

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextSearch) next.set("search", nextSearch);
        else next.delete("search");
        next.set("page", "1");
        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, searchInput, urlSearch, setSearchParams]);

  const queryParams = useMemo(() => {
    const params = {
      page: requestedPage,
      limit: PAGE_LIMIT,
      sort,
    };

    if (urlSearch) params.search = urlSearch;
    if (workStatus) params.work_status = workStatus;
    if (paymentStatus) params.payment_status = paymentStatus;
    if (orderChannel) params.order_channel = orderChannel;
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;

    return params;
  }, [
    requestedPage,
    sort,
    urlSearch,
    workStatus,
    paymentStatus,
    orderChannel,
    startDate,
    endDate,
  ]);

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useOrdersList(queryParams);

  const orders = Array.isArray(response?.data) ? response.data : [];
  const meta = response?.meta ?? {};
  const currentPage = Math.max(1, Number(meta.page) || requestedPage);
  const currentLimit = Math.max(1, Number(meta.limit) || PAGE_LIMIT);
  const total = Math.max(0, Number(meta.total) || 0);
  const totalPages = Math.max(
    1,
    Number(meta.total_pages) || Math.ceil(total / currentLimit) || 1,
  );

  const hasActiveFilters = Boolean(
    urlSearch ||
      workStatus ||
      paymentStatus ||
      orderChannel ||
      startDate ||
      endDate ||
      sort !== DEFAULT_ORDER_SORT ||
      searchInput.trim(),
  );

  // Jika halaman di URL melewati total halaman (mis. setelah hapus data),
  // pindahkan ke halaman valid terakhir.
  useEffect(() => {
    if (isLoading || isError || requestedPage <= totalPages) return;

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (totalPages <= 1) next.delete("page");
        else next.set("page", String(totalPages));
        return next;
      },
      { replace: true },
    );
  }, [isLoading, isError, requestedPage, totalPages, setSearchParams]);

  const handleFilterChange = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          next.set("page", "1");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const handlePageChange = useCallback(
    (nextPage) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (nextPage <= 1) next.delete("page");
        else next.set("page", String(nextPage));
        return next;
      });
    },
    [setSearchParams],
  );

  const handleClearSearch = useCallback(() => {
    setSearchInput("");
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("search");
        next.set("page", "1");
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const handleResetFilters = useCallback(() => {
    setSearchInput("");
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const handleDeleteConfirm = () => {
    if (!orderToDelete) return;

    const id = getOrderId(orderToDelete);
    if (!id) {
      setOrderToDelete(null);
      return;
    }

    deleteOrderMutation.mutate(id, {
      onSuccess: () => {
        setOrderToDelete(null);
        if (orders.length === 1 && currentPage > 1) {
          handlePageChange(currentPage - 1);
        }
      },
    });
  };

  const deleteTargetCode = orderToDelete
    ? getOrderCode(orderToDelete)
    : "pesanan ini";

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Daftar Pesanan"
        description="Pantau dan kelola seluruh pesanan masuk Sevenluck Apparel"
        action={
          <Button
            asChild
            className="w-full rounded-full bg-neutral-950 text-white shadow-none hover:bg-neutral-800 sm:w-auto"
          >
            <Link to="/orders/new">
              <Plus className="text-yellow-400" aria-hidden="true" />
              Pesanan Baru
            </Link>
          </Button>
        }
      />

      <section
        aria-label="Pencarian dan filter pesanan"
        className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white p-3 shadow-xs sm:p-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <Input
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Cari pesanan"
              placeholder="Cari kode pesanan, nama, atau kontak pelanggan..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="h-10 bg-white pl-9 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-200"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative w-full shrink-0 lg:w-60">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <Select
              value={sort}
              onValueChange={(value) =>
                handleFilterChange(
                  "sort",
                  value === DEFAULT_ORDER_SORT ? "" : value,
                )
              }
            >
              <SelectTrigger
                aria-label="Urutkan pesanan"
                className="h-10 w-full bg-white pl-9"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ORDER_SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <FilterSelect
            ariaLabel="Filter status pengerjaan"
            value={workStatus}
            onChange={(value) => handleFilterChange("work_status", value)}
            options={WORK_STATUSES}
            allLabel="Semua Pengerjaan"
            icon={ClipboardList}
          />
          <FilterSelect
            ariaLabel="Filter status pembayaran"
            value={paymentStatus}
            onChange={(value) => handleFilterChange("payment_status", value)}
            options={PAYMENT_ORDER_STATUSES}
            allLabel="Semua Pembayaran"
            icon={Wallet}
          />
          <FilterSelect
            ariaLabel="Filter kanal pemesanan"
            value={orderChannel}
            onChange={(value) => handleFilterChange("order_channel", value)}
            options={ORDER_CHANNELS}
            allLabel="Semua Kanal"
            icon={Store}
          />

          <div className="flex min-w-0 items-center gap-2 sm:col-span-2">
            <Input
              type="date"
              aria-label="Tanggal pesanan mulai"
              title="Tanggal pesanan mulai"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) =>
                handleFilterChange("start_date", event.target.value)
              }
              className="h-10 w-full min-w-0 flex-1 bg-white px-2 text-xs sm:text-sm"
            />
            <span className="shrink-0 text-xs text-neutral-400">s/d</span>
            <Input
              type="date"
              aria-label="Tanggal pesanan akhir"
              title="Tanggal pesanan akhir"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) =>
                handleFilterChange("end_date", event.target.value)
              }
              className="h-10 w-full min-w-0 flex-1 bg-white px-2 text-xs sm:text-sm"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-end border-t border-neutral-100 pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-8 gap-1.5 px-2.5 text-xs text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset Filter
            </Button>
          </div>
        )}
      </section>

      {isLoading ? (
        <LoadingSkeleton preset="table" />
      ) : isError ? (
        <ErrorState
          message={parseApiError(error).message}
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      ) : orders.length === 0 ? (
        hasActiveFilters || requestedPage > 1 ? (
          <EmptyState
            icon={SearchX}
            title="Pesanan tidak ditemukan"
            description="Tidak ada pesanan yang cocok dengan pencarian atau filter Anda. Coba kata kunci lain atau reset filter."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
              >
                <RotateCcw aria-hidden="true" />
                Reset Filter
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ShoppingCart}
            title="Belum ada pesanan tercatat"
            description="Mulai catat pesanan pertama Anda agar pengerjaan dan pembayaran dapat dipantau dari satu tempat."
            action={
              <Button asChild>
                <Link to="/orders/new">
                  <Plus aria-hidden="true" />
                  Buat Pesanan Pertama
                </Link>
              </Button>
            }
          />
        )
      ) : (
        <div
          className={cn(
            "space-y-4 transition-opacity",
            isFetching && "opacity-70",
          )}
          aria-busy={isFetching}
        >
          <OrdersTable orders={orders} onDeleteRequest={setOrderToDelete} />
          <OrdersMobileList
            orders={orders}
            onDeleteRequest={setOrderToDelete}
          />
          <Pagination
            page={currentPage}
            limit={currentLimit}
            total={total}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemLabel="pesanan"
          />
        </div>
      )}

      <ConfirmModal
        open={Boolean(orderToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleteOrderMutation.isPending) setOrderToDelete(null);
        }}
        title="Nonaktifkan pesanan?"
        description={`Pesanan ${deleteTargetCode} akan dinonaktifkan sementara dan tidak tampil di daftar. Riwayat pembayaran serta data pesanan tetap tersimpan.`}
        confirmText="Ya, Nonaktifkan"
        cancelText="Batal"
        variant="destructive"
        isLoading={deleteOrderMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

export default OrdersPage;
