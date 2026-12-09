import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  FileText,
  Hash,
  History,
  Loader2,
  ReceiptText,
  RefreshCw,
  Tag,
  UserRound,
  Wallet,
  X,
} from "lucide-react";

import { PaymentTypeBadge } from "@/components/payments/PaymentTypeBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { usePaymentDetail } from "@/hooks/usePayments";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import {
  formatDate,
  formatDateTimeWIB,
  formatRupiah,
} from "@/utils/formatters";
import {
  getPaymentCustomerName,
  getPaymentMethod,
  getPaymentNotes,
  getPaymentOrderCode,
  getPaymentOrderId,
} from "@/utils/paymentList";

function DetailItem({ icon: Icon, label, children, className }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
        {Icon && <Icon className="size-3 shrink-0" aria-hidden="true" />}
        {label}
      </dt>
      <dd className="mt-1 break-words text-[13px] font-medium text-slate-800">
        {children}
      </dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-4" aria-label="Memuat detail transaksi">
      <Skeleton className="h-24 w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-1.5">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-lg" />
    </div>
  );
}

/**
 * Modal detail satu transaksi pembayaran.
 * Data selalu diambil ulang dari GET /payments/:id saat modal dibuka.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {string|number|null} props.paymentId
 * @param {(payment: object, target: "Confirmed"|"Rejected") => void} [props.onAction]
 * @param {boolean} [props.isActionPending=false]
 */
export function PaymentDetailModal({
  open,
  onOpenChange,
  paymentId,
  onAction,
  isActionPending = false,
}) {
  const detailQuery = usePaymentDetail(open ? paymentId : null);
  const payment = detailQuery.data?.data ?? null;
  const error = detailQuery.isError ? parseApiError(detailQuery.error) : null;
  const isPending = payment?.payment_status === "Pending";
  const orderId = payment ? getPaymentOrderId(payment) : null;
  const orderPath = orderId ? `/orders/${orderId}` : "/orders";
  const notes = payment ? getPaymentNotes(payment) : "";

  const handleAction = (target) => {
    if (!payment || isActionPending) return;
    onAction?.(payment, target);
    onOpenChange?.(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg gap-0 overflow-y-auto rounded-xl border-slate-200/80 bg-card p-0 shadow-lg sm:max-w-lg">
        <DialogHeader className="space-y-2 border-b border-slate-200/70 px-5 py-5 pr-12 text-left sm:px-6">
          <DialogTitle className="flex items-start gap-2.5 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 p-1.5 text-neutral-700">
              <ReceiptText className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 break-words">Detail Pembayaran</span>
          </DialogTitle>
          <DialogDescription className="text-left text-sm leading-relaxed text-slate-500">
            Transaksi{" "}
            <span className="font-mono-num font-semibold text-slate-700">
              #{paymentId ?? "—"}
            </span>
          </DialogDescription>
          {payment && (
            <div className="flex">
              <StatusBadge
                type="payment_tx"
                status={payment.payment_status}
              />
            </div>
          )}
        </DialogHeader>

        <div className="px-5 py-5 sm:px-6">
          {detailQuery.isLoading ? (
            <DetailSkeleton />
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-lg border border-rose-200/80 bg-rose-50/60 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-rose-800">
                  {error.message}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 shrink-0 border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                onClick={() => detailQuery.refetch()}
                disabled={detailQuery.isFetching}
              >
                <RefreshCw
                  className={cn(
                    "size-3.5",
                    detailQuery.isFetching && "animate-spin",
                  )}
                  aria-hidden="true"
                />
                Coba Lagi
              </Button>
            </div>
          ) : payment ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  Nominal Pembayaran
                </p>
                <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                  <p className="font-mono-num text-2xl font-bold tabular-nums text-slate-900">
                    {formatRupiah(payment?.amount)}
                  </p>
                  <PaymentTypeBadge type={payment?.payment_type} />
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                <DetailItem icon={Tag} label="Tipe Pembayaran">
                  {payment?.payment_type || "—"}
                </DetailItem>
                <DetailItem icon={CreditCard} label="Metode">
                  {getPaymentMethod(payment)}
                </DetailItem>
                <DetailItem icon={CalendarDays} label="Tanggal Bayar">
                  <span className="font-mono-num">
                    {formatDate(payment?.payment_date)}
                  </span>
                </DetailItem>
                <DetailItem icon={Hash} label="ID Transaksi">
                  <span className="font-mono-num">#{payment?.id ?? "—"}</span>
                </DetailItem>
                <DetailItem icon={Clock3} label="Waktu Pencatatan">
                  <span className="font-mono-num">
                    {formatDateTimeWIB(payment?.created_at)}
                  </span>
                </DetailItem>
                <DetailItem icon={History} label="Terakhir Diperbarui">
                  <span className="font-mono-num">
                    {formatDateTimeWIB(payment?.updated_at)}
                  </span>
                </DetailItem>
              </dl>

              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-500">
                    <UserRound className="size-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono-num text-[13px] font-semibold text-neutral-800">
                      {getPaymentOrderCode(payment)}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {getPaymentCustomerName(payment)}
                    </p>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-8 shrink-0 gap-1 border-slate-200 bg-white px-2 text-[11px] text-slate-700 hover:bg-slate-50"
                  >
                    <Link to={orderPath}>
                      Buka Pesanan
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  <FileText className="size-3" aria-hidden="true" />
                  Catatan
                </p>
                <p className="mt-1.5 whitespace-pre-line break-words rounded-lg bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-600">
                  {notes || "Tanpa catatan."}
                </p>
              </div>

              {isPending && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800">
                  <Wallet
                    className="mt-0.5 size-3.5 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <p>
                    Transaksi ini masih{" "}
                    <span className="font-semibold">Pending</span> dan belum
                    dihitung ke Total Terkonfirmasi. Verifikasi akan
                    memperbarui status pembayaran pesanan dan tercatat pada
                    audit.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              icon={ReceiptText}
              title="Detail transaksi tidak tersedia"
              description="Data pembayaran tidak dapat dimuat saat ini. Muat ulang untuk mencoba mengambil detail transaksi kembali."
              action={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 w-full sm:w-auto"
                  onClick={() => detailQuery.refetch()}
                  disabled={detailQuery.isFetching}
                >
                  <RefreshCw
                    className={cn(
                      "size-3.5",
                      detailQuery.isFetching && "animate-spin",
                    )}
                    aria-hidden="true"
                  />
                  Muat Ulang
                </Button>
              }
              className="px-4 py-8"
            />
          )}
        </div>

        <DialogFooter className="flex flex-col-reverse gap-2.5 border-t border-slate-200/70 bg-slate-50/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <Button
            type="button"
            variant="outline"
            className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
            onClick={() => onOpenChange?.(false)}
            disabled={isActionPending}
          >
            Tutup
          </Button>

          {isPending && (
            <>
              <Button
                type="button"
                variant="outline"
                className="w-full border-rose-200 bg-white text-rose-700 hover:bg-rose-50 hover:text-rose-800 sm:w-auto"
                onClick={() => handleAction("Rejected")}
                disabled={isActionPending}
              >
                {isActionPending ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <X className="size-4" aria-hidden="true" />
                )}
                Tolak
              </Button>
              <Button
                type="button"
                className="w-full bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 sm:w-auto"
                onClick={() => handleAction("Confirmed")}
                disabled={isActionPending}
              >
                {isActionPending ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Check className="size-4" aria-hidden="true" />
                )}
                Konfirmasi
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default PaymentDetailModal;
