import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Info,
  ReceiptText,
  RotateCcw,
  Search,
  SearchX,
  Wallet,
  X,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { InvoicesMobileList } from "@/components/tables/InvoicesMobileList";
import { InvoicesTable } from "@/components/tables/InvoicesTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAYMENT_ORDER_STATUSES } from "@/constants/orderOptions";
import { useDebounce } from "@/hooks/useDebounce";
import { useOrdersList } from "@/hooks/useOrders";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { normalizeInvoiceSearch } from "@/utils/invoiceList";

const PAGE_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 400;
const ALL_VALUE = "all";

function PaymentStatusFilter({ value, onChange }) {
  return (
    <div className="relative min-w-0">
      <Wallet
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
        aria-hidden="true"
      />
      <Select
        value={value || ALL_VALUE}
        onValueChange={(next) => onChange(next === ALL_VALUE ? "" : next)}
      >
        <SelectTrigger
          aria-label="Filter status pembayaran"
          className="h-10 w-full bg-white pl-9"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>Semua Pembayaran</SelectItem>
          {PAYMENT_ORDER_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {status}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function readEnumParam(searchParams, key, allowed) {
  const value = searchParams.get(key) ?? "";
  return allowed.includes(value) ? value : "";
}

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const paymentStatus = readEnumParam(
    searchParams,
    "payment_status",
    PAYMENT_ORDER_STATUSES,
  );
  const requestedPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
  );

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [showInfo, setShowInfo] = useState(true);
  const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);

  // Sinkronkan input lokal saat URL berubah (back/forward atau reset filter).
  useEffect(() => {
    setSearchInput((current) => (current === urlSearch ? current : urlSearch));
  }, [urlSearch]);

  // Commit pencarian yang sudah di-debounce ke URL + reset halaman ke 1.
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
      sort: "order_date_desc",
    };

    const search = normalizeInvoiceSearch(urlSearch);
    if (search) params.search = search;
    if (paymentStatus) params.payment_status = paymentStatus;

    return params;
  }, [requestedPage, urlSearch, paymentStatus]);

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
    urlSearch || paymentStatus || searchInput.trim(),
  );

  // Jika halaman di URL melewati total halaman, pindahkan ke halaman valid.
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

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Invoice Pesanan"
        description="Pratinjau dan cetak invoice transaksi pelanggan secara dinamis dari data pesanan terkonfirmasi"
      />

      {showInfo && (
        <aside
          aria-label="Informasi invoice dinamis"
          className="flex items-start gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 sm:items-center"
        >
          <Info
            className="mt-0.5 size-4 shrink-0 text-neutral-700 sm:mt-0"
            aria-hidden="true"
          />
          <p className="min-w-0 flex-1 text-xs leading-relaxed text-neutral-700 sm:text-[13px]">
            Invoice dibuat dinamis dari data pesanan dan pembayaran berstatus{" "}
            <span className="font-semibold text-neutral-900">Confirmed</span> terbaru. Nomor
            invoice mengikuti kode pesanan, sehingga selalu konsisten saat
            dibuka atau dicetak kembali.
          </p>
          <button
            type="button"
            onClick={() => setShowInfo(false)}
            aria-label="Tutup informasi invoice"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-200"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </aside>
      )}

      <section
        aria-label="Pencarian dan filter invoice"
        className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white p-3 shadow-xs sm:p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
              aria-label="Cari invoice atau pesanan"
              placeholder="Cari kode invoice, kode pesanan, atau nama pelanggan..."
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

          <div className="w-full shrink-0 sm:w-56 lg:w-60">
            <PaymentStatusFilter
              value={paymentStatus}
              onChange={(value) =>
                handleFilterChange("payment_status", value)
              }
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
            title="Invoice tidak ditemukan"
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
            icon={ReceiptText}
            title="Belum ada invoice tersedia"
            description="Invoice dibuat dari pesanan yang tersimpan. Tambahkan pesanan terlebih dahulu agar dapat dipratinjau dan dicetak."
            action={
              <Button asChild>
                <Link to="/orders">Lihat Daftar Pesanan</Link>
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
          <InvoicesTable orders={orders} />
          <InvoicesMobileList orders={orders} />
          <Pagination
            page={currentPage}
            limit={currentLimit}
            total={total}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemLabel="invoice"
          />
        </div>
      )}
    </div>
  );
}

export default InvoicesPage;
