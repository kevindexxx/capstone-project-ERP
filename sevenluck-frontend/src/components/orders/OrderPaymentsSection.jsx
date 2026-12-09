import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock3,
  Plus,
  RefreshCw,
  Wallet,
  X,
} from "lucide-react";

import { RecordPaymentModal } from "@/components/forms/RecordPaymentModal";
import { PaymentTypeBadge } from "@/components/payments/PaymentTypeBadge";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useOrderPayments,
  useOrderPaymentSummary,
  useUpdatePaymentStatus,
} from "@/hooks/usePayments";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatDate, formatRupiah } from "@/utils/formatters";

function toNumber(value) {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function SummaryMetric({ label, value, tone = "default", className }) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2.5",
        className,
      )}
    >
      <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd
        className={cn(
          "font-mono-num mt-1 break-words text-sm font-semibold tabular-nums",
          tone === "default" && "text-slate-900",
          tone === "paid" && "text-emerald-700",
          tone === "outstanding" && "text-rose-700",
          tone === "settled" && "text-slate-900",
        )}
      >
        {formatRupiah(value)}
      </dd>
    </div>
  );
}

function ErrorNotice({ message, onRetry, isRetrying }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-lg border border-rose-200/80 bg-rose-50/60 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <AlertTriangle
          className="mt-0.5 size-4 shrink-0 text-rose-600"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-rose-800">{message}</p>
      </div>
      {onRetry && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 shrink-0 border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
          onClick={onRetry}
          disabled={isRetrying}
        >
          <RefreshCw
            className={cn("size-3.5", isRetrying && "animate-spin")}
            aria-hidden="true"
          />
          Coba Lagi
        </Button>
      )}
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="space-y-4" aria-label="Memuat ringkasan pembayaran">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "rounded-lg border border-slate-200/70 bg-slate-50/60 px-3 py-2.5",
              index === 2 && "col-span-2 sm:col-span-1",
            )}
          >
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-2 h-4 w-24" />
          </div>
        ))}
      </div>
      <Skeleton className="h-2.5 w-full rounded-full" />
      <Skeleton className="h-9 w-36 rounded-md" />
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="divide-y divide-slate-100" aria-label="Memuat transaksi">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-4"
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

function PaymentActions({
  payment,
  onAction,
  disabled,
  align = "start",
  className,
}) {
  if (payment?.payment_status !== "Pending") {
    return (
      <span
        className={cn(
          "text-[11px] font-medium text-slate-400",
          align === "end" && "block text-right",
          className,
        )}
      >
        Final
      </span>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5",
        align === "end" && "justify-end",
        className,
      )}
    >
      <Button
        type="button"
        size="sm"
        className="h-7 bg-emerald-600 px-2.5 text-[11px] text-white shadow-xs hover:bg-emerald-700"
        onClick={() => onAction(payment, "Confirmed")}
        disabled={disabled}
      >
        <Check className="size-3" aria-hidden="true" />
        Konfirmasi
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-7 border-rose-200 bg-white px-2.5 text-[11px] text-rose-700 hover:bg-rose-50 hover:text-rose-800"
        onClick={() => onAction(payment, "Rejected")}
        disabled={disabled}
      >
        <X className="size-3" aria-hidden="true" />
        Tolak
      </Button>
    </div>
  );
}

/**
 * Ringkasan + riwayat pembayaran pesanan.
 * TotalPaid, Outstanding, dan status pembayaran pesanan sepenuhnya dibaca
 * dari GET /orders/:id/payment-summary. Frontend hanya menghitung persentase
 * progress visual dan total transaksi Pending (tidak dicampur ke TotalPaid).
 *
 * @param {object} props
 * @param {string|number} props.orderId
 */
export function OrderPaymentsSection({ orderId }) {
  const [recordOpen, setRecordOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const summaryQuery = useOrderPaymentSummary(orderId);
  const paymentsQuery = useOrderPayments(orderId);
  const updateStatus = useUpdatePaymentStatus();

  const summary = summaryQuery.data?.data ?? null;
  const payments = Array.isArray(paymentsQuery.data?.data)
    ? paymentsQuery.data.data
    : [];

  const summaryError = summaryQuery.isError
    ? parseApiError(summaryQuery.error)
    : null;
  const paymentsError = paymentsQuery.isError
    ? parseApiError(paymentsQuery.error)
    : null;

  const totalAmount = toNumber(summary?.total_amount);
  const totalPaid = toNumber(summary?.total_paid);
  const outstanding = toNumber(summary?.outstanding);
  const paymentStatus = summary?.payment_status ?? null;
  const isPaid = Boolean(summary) && outstanding <= 0;

  const pendingTransactions = payments.filter(
    (payment) => payment?.payment_status === "Pending",
  );
  const pendingTotal = pendingTransactions.reduce(
    (total, payment) => total + toNumber(payment?.amount),
    0,
  );

  const percentage =
    totalAmount > 0
      ? Math.min(100, Math.max(0, Math.round((totalPaid / totalAmount) * 100)))
      : 0;
  const dpTarget = totalAmount * 0.5;
  const dpShortfall = Math.max(dpTarget - totalPaid, 0);
  const isDpMet = totalAmount > 0 && totalPaid >= dpTarget;

  const actionTarget = pendingAction?.target ?? null;
  const actionPayment = pendingAction?.payment ?? null;
  const isConfirmAction = actionTarget === "Confirmed";

  const handleAction = (payment, target) => {
    if (!payment || updateStatus.isPending) return;
    setPendingAction({ payment, target });
  };

  const handleConfirmAction = () => {
    if (!actionPayment || !actionTarget || updateStatus.isPending) return;

    updateStatus.mutate(
      {
        paymentId: actionPayment.id,
        payload: { payment_status: actionTarget },
      },
      {
        onSuccess: () => setPendingAction(null),
      },
    );
  };

  const actionDescription = actionPayment
    ? `Transaksi ${actionPayment.payment_type || "pembayaran"} sebesar ${formatRupiah(
        actionPayment.amount,
      )} akan ditandai ${
        isConfirmAction ? "Confirmed" : "Rejected"
      }. ${
        isConfirmAction
          ? "Nominal akan dihitung ke Total Terkonfirmasi dan status pembayaran pesanan diperbarui."
          : "Nominal tidak akan dihitung ke Total Terkonfirmasi dan status pembayaran pesanan diperbarui."
      } Aksi ini tercatat pada audit.`
    : "";

  return (
    <>
      <section
        aria-labelledby="order-payments-title"
        className="overflow-hidden rounded-xl border border-slate-200/80 bg-card shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="order-payments-title"
              className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-900"
            >
              <Wallet
                className="size-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              Ringkasan Pembayaran
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Total terkonfirmasi, sisa tagihan, dan status pembayaran pesanan
              dihitung oleh server.
            </p>
          </div>
          {paymentStatus && (
            <StatusBadge type="payment_order" status={paymentStatus} />
          )}
        </div>

        <div className="px-5 py-5">
          {summaryQuery.isLoading && !summary ? (
            <SummarySkeleton />
          ) : summaryError ? (
            <ErrorNotice
              message={summaryError.message}
              onRetry={() => summaryQuery.refetch()}
              isRetrying={summaryQuery.isFetching}
            />
          ) : summary ? (
            <div className="space-y-4">
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <SummaryMetric
                  label="Total Pesanan"
                  value={totalAmount}
                />
                <SummaryMetric
                  label="Pembayaran Terkonfirmasi"
                  value={totalPaid}
                  tone="paid"
                />
                <SummaryMetric
                  label="Sisa Tagihan"
                  value={outstanding}
                  tone={outstanding > 0 ? "outstanding" : "settled"}
                  className="col-span-2 sm:col-span-1"
                />
              </dl>

              {pendingTransactions.length > 0 && (
                <p
                  role="status"
                  className="flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-lg border border-amber-200/70 bg-amber-50/60 px-3 py-2 text-[11px] leading-relaxed text-amber-800"
                >
                  <Clock3
                    className="size-3.5 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <span>
                    Menunggu konfirmasi:{" "}
                    <span className="font-mono-num font-semibold text-amber-900">
                      {formatRupiah(pendingTotal)}
                    </span>
                  </span>
                  <span className="text-amber-700/80">
                    · belum dihitung ke Total Terkonfirmasi.
                  </span>
                </p>
              )}

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-600">
                    Progres Pembayaran
                  </span>
                  <span className="font-mono-num text-xs font-semibold text-slate-900">
                    {percentage}%
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-valuenow={percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progres pembayaran terkonfirmasi"
                  className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                >
                  <span
                    className={cn(
                      "block h-full rounded-full transition-[width] duration-300",
                      isPaid ? "bg-emerald-500" : "bg-neutral-950",
                    )}
                    style={{ width: `${percentage}%` }}
                  />
                  <span
                    aria-hidden="true"
                    title="Target DP 50%"
                    className="absolute left-1/2 top-1/2 z-10 h-3.5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500"
                  />
                </div>

                <div className="mt-1 grid grid-cols-3 text-[10px] text-slate-400">
                  <span>0%</span>
                  <span className="text-center font-medium text-amber-600">
                    50% (DP)
                  </span>
                  <span className="text-right">100%</span>
                </div>
              </div>

              {totalAmount > 0 && (
                <div
                  className={cn(
                    "flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[11px] leading-relaxed",
                    isDpMet
                      ? "border-emerald-200/80 bg-emerald-50/70 text-emerald-800"
                      : "border-amber-200/80 bg-amber-50/70 text-amber-800",
                  )}
                >
                  {isDpMet ? (
                    <CheckCircle2
                      className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="mt-0.5 size-3.5 shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                  )}
                  <p>
                    {isDpMet ? (
                      <>
                        Target DP minimal 50%{" "}
                        <span className="font-mono-num font-semibold">
                          {formatRupiah(dpTarget)}
                        </span>{" "}
                        sudah terpenuhi.
                      </>
                    ) : (
                      <>
                        Kurang{" "}
                        <span className="font-mono-num font-semibold">
                          {formatRupiah(dpShortfall)}
                        </span>{" "}
                        untuk mencapai target DP 50%{" "}
                        <span className="font-mono-num font-semibold">
                          {formatRupiah(dpTarget)}
                        </span>
                        .
                      </>
                    )}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2 border-t border-slate-200/70 pt-4 sm:flex-row sm:items-end sm:justify-between">
                <p
                  className={cn(
                    "text-[11px] leading-relaxed",
                    isPaid
                      ? "font-medium text-emerald-700"
                      : "text-slate-500",
                  )}
                >
                  {isPaid
                    ? "Pesanan sudah lunas"
                    : "Transaksi baru berstatus Pending sampai diverifikasi."}
                </p>
                <span
                  className="block sm:w-auto"
                  title={isPaid ? "Pesanan sudah lunas" : undefined}
                >
                  <Button
                    type="button"
                    className="w-full bg-neutral-950 text-white shadow-xs hover:bg-neutral-800 sm:w-auto"
                    onClick={() => setRecordOpen(true)}
                    disabled={isPaid}
                    aria-describedby={
                      isPaid ? "order-payments-paid-note" : undefined
                    }
                  >
                    <Plus aria-hidden="true" />
                    Catat Pembayaran
                  </Button>
                </span>
              </div>
              {isPaid && (
                <span id="order-payments-paid-note" className="sr-only">
                  Pesanan sudah lunas
                </span>
              )}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-xs text-slate-500">
              Ringkasan pembayaran belum tersedia untuk pesanan ini.
            </p>
          )}
        </div>

        <div className="border-t border-slate-200/70">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold tracking-tight text-slate-900">
                Riwayat Transaksi Pembayaran
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Transaksi Pending dapat dikonfirmasi atau ditolak. Transaksi
                lain bersifat final.
              </p>
            </div>
            {!paymentsQuery.isLoading && !paymentsError && (
              <Badge
                variant="outline"
                className="shrink-0 border-slate-200 bg-slate-50 text-[10px] font-medium text-slate-600"
              >
                {payments.length} transaksi
              </Badge>
            )}
          </div>

          {paymentsQuery.isLoading ? (
            <HistorySkeleton />
          ) : paymentsError ? (
            <div className="px-5 pb-5">
              <ErrorNotice
                message={paymentsError.message}
                onRetry={() => paymentsQuery.refetch()}
                isRetrying={paymentsQuery.isFetching}
              />
            </div>
          ) : payments.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="Belum ada transaksi pembayaran"
              description="Catat pembayaran DP, pelunasan, atau pembayaran lainnya agar status tagihan pesanan ini ikut diperbarui."
              action={
                <Button
                  type="button"
                  className="w-full bg-neutral-950 text-white shadow-xs hover:bg-neutral-800 sm:w-auto"
                  onClick={() => setRecordOpen(true)}
                  disabled={isPaid}
                >
                  <Plus aria-hidden="true" />
                  Catat Pembayaran
                </Button>
              }
              className="mx-5 mb-5 px-4 py-9"
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full table-auto text-left text-[13px]">
                  <thead className="border-y border-slate-200/80 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 font-semibold">
                        Tanggal / Metode
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">
                        Tipe / Catatan
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-2.5 text-right font-semibold"
                      >
                        Nominal
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-2.5 text-right font-semibold"
                      >
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.map((payment, index) => {
                      const notes =
                        typeof payment?.notes === "string"
                          ? payment.notes.trim()
                          : "";

                      return (
                        <tr
                          key={payment?.id ?? `payment-${index}`}
                          className="align-top transition-colors hover:bg-slate-50/60"
                        >
                          <td className="px-3 py-3">
                            <p className="font-mono-num whitespace-nowrap text-xs font-medium text-slate-900">
                              {formatDate(payment?.payment_date)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {payment?.payment_method || "—"}
                            </p>
                          </td>
                          <td className="max-w-[16rem] px-3 py-3">
                            <PaymentTypeBadge type={payment?.payment_type} />
                            <p className="mt-1 break-words text-[11px] leading-relaxed text-slate-500">
                              {notes || "Tanpa catatan."}
                            </p>
                          </td>
                          <td className="font-mono-num whitespace-nowrap px-3 py-3 text-right text-xs font-semibold text-slate-900">
                            {formatRupiah(payment?.amount)}
                          </td>
                          <td className="px-3 py-3">
                            <StatusBadge
                              type="payment_tx"
                              status={payment?.payment_status}
                            />
                          </td>
                          <td className="px-5 py-3 text-right">
                            <PaymentActions
                              payment={payment}
                              onAction={handleAction}
                              disabled={updateStatus.isPending}
                              align="end"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-slate-100 md:hidden">
                {payments.map((payment, index) => {
                  const notes =
                    typeof payment?.notes === "string"
                      ? payment.notes.trim()
                      : "";

                  return (
                    <article
                      key={payment?.id ?? `payment-mobile-${index}`}
                      className="space-y-2.5 px-5 py-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <PaymentTypeBadge type={payment?.payment_type} />
                        <StatusBadge
                          type="payment_tx"
                          status={payment?.payment_status}
                        />
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 text-[11px] text-slate-500">
                          <p className="font-mono-num text-xs font-medium text-slate-900">
                            {formatDate(payment?.payment_date)}
                          </p>
                          <p className="mt-0.5">
                            {payment?.payment_method || "Metode —"}
                          </p>
                        </div>
                        <p className="font-mono-num shrink-0 text-right text-sm font-semibold text-slate-900">
                          {formatRupiah(payment?.amount)}
                        </p>
                      </div>

                      <p className="break-words rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                        {notes || "Tanpa catatan."}
                      </p>

                      <PaymentActions
                        payment={payment}
                        onAction={handleAction}
                        disabled={updateStatus.isPending}
                        className="pt-0.5"
                      />
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      <RecordPaymentModal
        open={recordOpen}
        onOpenChange={setRecordOpen}
        orderId={orderId}
        summary={summary}
        order={
          summary
            ? {
                id: orderId,
                order_code: summary.order_code,
                total_amount: summary.total_amount,
                payment_summary: summary,
              }
            : { id: orderId }
        }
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
    </>
  );
}

export default OrderPaymentsSection;
