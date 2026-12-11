import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  ListFilter,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  Tag,
  Wallet,
  X,
  XCircle,
} from "lucide-react";

import { RecordPaymentModal } from "@/components/forms/RecordPaymentModal";
import { OrderPickerModal } from "@/components/payments/OrderPickerModal";
import { PaymentDetailModal } from "@/components/payments/PaymentDetailModal";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { PaymentsMobileList } from "@/components/tables/PaymentsMobileList";
import { PaymentsTable } from "@/components/tables/PaymentsTable";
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
  PAYMENT_METHODS,
  PAYMENT_TX_STATUSES,
  PAYMENT_TYPES,
} from "@/constants/paymentOptions";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useAllPayments,
  usePaymentsList,
  useUpdatePaymentStatus,
} from "@/hooks/usePayments";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatRupiah } from "@/utils/formatters";
import {
  getPaymentId,
  getPaymentOrderCode,
  matchesPaymentSearch,
} from "@/utils/paymentList";

const PAGE_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 400;
const ALL_VALUE = "all";

const STATUS_TABS = [
  {
    value: "",
    label: "Semua",
    icon: ListFilter,
    activeClassName: "border-neutral-900 bg-neutral-950 text-white",
  },
  {
    value: "Pending",
    label: "Pending",
    icon: Clock3,
    activeClassName: "border-amber-200 bg-amber-50 text-amber-800",
  },
  {
    value: "Confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
    activeClassName: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    value: "Rejected",
    label: "Rejected",
    icon: XCircle,
    activeClassName: "border-rose-200 bg-rose-50 text-rose-700",
  },
];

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

function readEnumParam(searchParams, key, allowed) {
  const value = searchParams.get(key) ?? "";
  return allowed.includes(value) ? value : "";
}

export function PaymentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const paymentStatus = readEnumParam(
    searchParams,
    "payment_status",
    PAYMENT_TX_STATUSES,
  );
  const paymentType = readEnumParam(
    searchParams,
    "payment_type",
    PAYMENT_TYPES,
  );
  const paymentMethod = readEnumParam(
    searchParams,
    "payment_method",
    PAYMENT_METHODS,
  );
  const startDate = searchParams.get("start_date") ?? "";
  const endDate = searchParams.get("end_date") ?? "";
  const requestedPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
  );

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [recordOrder, setRecordOrder] = useState(null);
  const [recordOpen, setRecordOpen] = useState(false);
  const [detailPaymentId, setDetailPaymentId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);

  const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);
  const updateStatus = useUpdatePaymentStatus();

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

  // Filter yang didukung query backend GET /payments.
  const serverFilters = useMemo(() => {
    const filters = {};
    if (paymentStatus) filters.payment_status = paymentStatus;
    if (paymentType) filters.payment_type = paymentType;
    if (startDate) filters.start_date = startDate;
    if (endDate) filters.end_date = endDate;
    return filters;
  }, [paymentStatus, paymentType, startDate, endDate]);

  const normalizedSearch = urlSearch.trim();
  // `search` dan `payment_method` belum ada di kontrak GET /payments,
  // sehingga diterapkan di klien setelah data server diambil.
  const needsClientFiltering = Boolean(normalizedSearch || paymentMethod);

  const matchesClientFilters = useCallback(
    (payment) => {
      if (paymentMethod && payment?.payment_method !== paymentMethod) {
        return false;
      }
      if (!normalizedSearch) return true;
      return matchesPaymentSearch(payment, normalizedSearch);
    },
    [paymentMethod, normalizedSearch],
  );

  const listParams = useMemo(
    () => ({
      page: requestedPage,
      limit: PAGE_LIMIT,
      ...serverFilters,
    }),
    [requestedPage, serverFilters],
  );

  const listQuery = usePaymentsList(listParams, {
    enabled: !needsClientFiltering,
  });
  const allQuery = useAllPayments(serverFilters, {
    enabled: needsClientFiltering,
  });
  const activeQuery = needsClientFiltering ? allQuery : listQuery;

  const rawPayments = Array.isArray(activeQuery.data?.data)
    ? activeQuery.data.data
    : [];
  const filteredPayments = needsClientFiltering
    ? rawPayments.filter(matchesClientFilters)
    : rawPayments;

  const meta = listQuery.data?.meta ?? {};
  const serverPage = Math.max(1, Number(meta.page) || requestedPage);
  const serverLimit = Math.max(1, Number(meta.limit) || PAGE_LIMIT);
  const serverTotal = Math.max(0, Number(meta.total) || 0);
  const serverTotalPages = Math.max(
    1,
    Number(meta.total_pages) || Math.ceil(serverTotal / serverLimit) || 1,
  );

  const localTotal = filteredPayments.length;
  const localTotalPages = Math.max(1, Math.ceil(localTotal / PAGE_LIMIT));
  const localPage = Math.min(requestedPage, localTotalPages);

  const currentPage = needsClientFiltering ? localPage : serverPage;
  const currentLimit = needsClientFiltering ? PAGE_LIMIT : serverLimit;
  const total = needsClientFiltering ? localTotal : serverTotal;
  const totalPages = needsClientFiltering ? localTotalPages : serverTotalPages;
  const payments = needsClientFiltering
    ? filteredPayments.slice(
        (localPage - 1) * PAGE_LIMIT,
        localPage * PAGE_LIMIT,
      )
    : filteredPayments;

  const isLoading = activeQuery.isLoading;
  const isError = activeQuery.isError;
  const error = activeQuery.error;
  const isFetching = activeQuery.isFetching;
  const refetch = activeQuery.refetch;

  const hasActiveFilters = Boolean(
    urlSearch ||
      paymentStatus ||
      paymentType ||
      paymentMethod ||
      startDate ||
      endDate ||
      searchInput.trim(),
  );

  // Jika halaman di URL melewati total halaman (mis. setelah verifikasi),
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

  const handleSelectOrder = useCallback((order) => {
    setRecordOrder(order);
    setRecordOpen(true);
  }, []);

  const handleDetail = useCallback((payment) => {
    setDetailPaymentId(getPaymentId(payment));
  }, []);

  const handleAction = useCallback((payment, target) => {
    if (!payment || !PAYMENT_TX_STATUSES.includes(target)) return;
    setPendingAction({ payment, target });
  }, []);

  const actionPayment = pendingAction?.payment ?? null;
  const isConfirmAction = pendingAction?.target === "Confirmed";

  const handleConfirmAction = () => {
    const paymentId = getPaymentId(actionPayment);
    if (!paymentId || !pendingAction?.target || updateStatus.isPending) return;

    updateStatus.mutate(
      {
        paymentId,
        payload: { payment_status: pendingAction.target },
      },
      {
        onSuccess: () => setPendingAction(null),
      },
    );
  };

  const actionDescription = actionPayment
    ? `Transaksi ${actionPayment.payment_type || "pembayaran"} untuk pesanan ${getPaymentOrderCode(
        actionPayment,
      )} sebesar ${formatRupiah(actionPayment.amount)} akan ditandai ${
        isConfirmAction ? "Confirmed" : "Rejected"
      }. ${
        isConfirmAction
          ? "Nominal akan dihitung ke Total Terkonfirmasi dan status pembayaran pesanan diperbarui."
          : "Nominal tidak akan dihitung ke Total Terkonfirmasi dan status pembayaran pesanan diperbarui."
      } Aksi ini tercatat pada audit.`
    : "";

  const showTruncatedNotice = Boolean(
    needsClientFiltering && activeQuery.data?.meta?.truncated,
  );

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Manajemen Pembayaran"
        description="Catat, verifikasi, dan pantau seluruh transaksi DP maupun pelunasan pesanan"
        action={
          <Button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="w-full rounded-full bg-neutral-950 text-white shadow-none hover:bg-neutral-800 sm:w-auto"
          >
            <Plus className="text-yellow-400" aria-hidden="true" />
            Catat Pembayaran
          </Button>
        }
      />

      <section
        aria-label="Pencarian dan filter pembayaran"
        className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white p-3 shadow-xs sm:p-4"
      >
        <div
          role="tablist"
          aria-label="Filter status transaksi"
          className="flex flex-wrap items-center gap-1.5"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = paymentStatus === tab.value;
            const Icon = tab.icon;

            return (
              <button
                key={tab.value || "all"}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() =>
                  handleFilterChange("payment_status", tab.value)
                }
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-200",
                  isActive
                    ? tab.activeClassName
                    : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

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
              aria-label="Cari transaksi pembayaran"
              placeholder="Cari kode pesanan, nama pelanggan, atau catatan..."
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

          <div className="grid grid-cols-2 gap-3 lg:w-[22rem] lg:shrink-0">
            <FilterSelect
              ariaLabel="Filter tipe pembayaran"
              value={paymentType}
              onChange={(value) =>
                handleFilterChange("payment_type", value)
              }
              options={PAYMENT_TYPES}
              allLabel="Semua Tipe"
              icon={Tag}
            />
            <FilterSelect
              ariaLabel="Filter metode pembayaran"
              value={paymentMethod}
              onChange={(value) =>
                handleFilterChange("payment_method", value)
              }
              options={PAYMENT_METHODS}
              allLabel="Semua Metode"
              icon={CreditCard}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2 sm:max-w-md">
            <CalendarDays
              className="hidden size-4 shrink-0 text-neutral-400 sm:block"
              aria-hidden="true"
            />
            <Input
              type="date"
              aria-label="Tanggal pembayaran mulai"
              title="Tanggal pembayaran mulai"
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
              aria-label="Tanggal pembayaran akhir"
              title="Tanggal pembayaran akhir"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) =>
                handleFilterChange("end_date", event.target.value)
              }
              className="h-10 w-full min-w-0 flex-1 bg-white px-2 text-xs sm:text-sm"
            />
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-9 w-full gap-1.5 border border-neutral-200 px-3 text-xs text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 sm:w-auto"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset Filter
            </Button>
          )}
        </div>
      </section>

      {needsClientFiltering && !isLoading && !isError && (
        <p className="text-[11px] leading-relaxed text-neutral-500">
          Pencarian dan filter metode diterapkan ke seluruh transaksi yang
          cocok dengan filter server.
          {showTruncatedNotice
            ? " Pencarian dibatasi pada 2.000 transaksi terbaru."
            : ""}
        </p>
      )}

      {isLoading ? (
        <LoadingSkeleton preset="table" />
      ) : isError ? (
        <ErrorState
          message={parseApiError(error).message}
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      ) : payments.length === 0 ? (
        hasActiveFilters || requestedPage > 1 ? (
          <EmptyState
            icon={SearchX}
            title="Transaksi tidak ditemukan"
            description="Tidak ada transaksi yang cocok dengan pencarian atau filter Anda. Coba kata kunci lain atau reset filter."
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
            icon={Wallet}
            title="Belum ada transaksi pembayaran"
            description="Catat pembayaran DP, pelunasan, atau pembayaran lainnya untuk pesanan yang masih berjalan."
            action={
              <Button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="rounded-full bg-neutral-950 text-white shadow-none hover:bg-neutral-800"
              >
                <Plus className="text-yellow-400" aria-hidden="true" />
                Catat Pembayaran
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
          <PaymentsTable
            payments={payments}
            onDetail={handleDetail}
            onAction={handleAction}
            isActionPending={updateStatus.isPending}
          />
          <PaymentsMobileList
            payments={payments}
            onDetail={handleDetail}
            onAction={handleAction}
            isActionPending={updateStatus.isPending}
          />
          <Pagination
            page={currentPage}
            limit={currentLimit}
            total={total}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemLabel="transaksi"
          />
        </div>
      )}

      <OrderPickerModal
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={handleSelectOrder}
      />

      <RecordPaymentModal
        open={recordOpen}
        onOpenChange={setRecordOpen}
        order={recordOrder ?? undefined}
      />

      <PaymentDetailModal
        open={Boolean(detailPaymentId)}
        onOpenChange={(open) => {
          if (!open) setDetailPaymentId(null);
        }}
        paymentId={detailPaymentId}
        onAction={handleAction}
        isActionPending={updateStatus.isPending}
      />

      <ConfirmModal
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !updateStatus.isPending) setPendingAction(null);
        }}
        title={
          isConfirmAction
            ? "Konfirmasi pembayaran ini?"
            : "Tolak pembayaran ini?"
        }
        description={actionDescription}
        confirmText={isConfirmAction ? "Ya, Konfirmasi" : "Ya, Tolak"}
        cancelText="Batal"
        variant={isConfirmAction ? "default" : "destructive"}
        isLoading={updateStatus.isPending}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}

export default PaymentsPage;
