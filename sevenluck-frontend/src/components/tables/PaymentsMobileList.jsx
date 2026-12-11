import { Link } from "react-router-dom";
import {
  CalendarDays,
  Check,
  CreditCard,
  Eye,
  Tag,
  UserRound,
  X,
} from "lucide-react";

import { PaymentTypeBadge } from "@/components/payments/PaymentTypeBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDate, formatRupiah } from "@/utils/formatters";
import {
  getPaymentCustomerName,
  getPaymentId,
  getPaymentMethod,
  getPaymentNotes,
  getPaymentOrderCode,
  getPaymentOrderId,
} from "@/utils/paymentList";

/**
 * Card list transaksi pembayaran untuk mobile (360px–767px).
 * @param {Array<object>} [payments=[]]
 * @param {(payment: object) => void} [onDetail]
 * @param {(payment: object, target: "Confirmed"|"Rejected") => void} [onAction]
 * @param {boolean} [isActionPending=false]
 */
export function PaymentsMobileList({
  payments = [],
  onDetail,
  onAction,
  isActionPending = false,
}) {
  return (
    <div className="space-y-3 md:hidden">
      {payments.map((payment, index) => {
        const id = getPaymentId(payment);
        const orderId = getPaymentOrderId(payment);
        const orderCode = getPaymentOrderCode(payment);
        const customerName = getPaymentCustomerName(payment);
        const notes = getPaymentNotes(payment);
        const method = getPaymentMethod(payment);
        const isPending = payment?.payment_status === "Pending";
        const orderPath = orderId ? `/orders/${orderId}` : "/orders";

        return (
          <article
            key={id ?? `payment-mobile-${index}`}
            className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  to={orderPath}
                  className="font-mono-num block truncate text-sm font-semibold text-neutral-800 underline-offset-2 hover:text-neutral-950 hover:underline"
                  title={orderCode}
                >
                  {orderCode}
                </Link>
                {id && (
                  <p className="font-mono-num mt-0.5 text-[11px] text-slate-400">
                    Transaksi #{id}
                  </p>
                )}
              </div>
              <StatusBadge
                type="payment_tx"
                status={payment?.payment_status}
              />
            </div>

            <div className="flex items-start gap-2 border-t border-slate-100 pt-3">
              <UserRound
                className="mt-0.5 size-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <p
                className="min-w-0 truncate text-sm font-medium text-slate-900"
                title={customerName}
              >
                {customerName}
              </p>
            </div>

            <p className="font-mono-num text-xl font-bold tabular-nums text-slate-900">
              {formatRupiah(payment?.amount)}
            </p>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-[11px]">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  <Tag className="size-3" aria-hidden="true" />
                  Tipe
                </p>
                <div className="mt-1">
                  <PaymentTypeBadge type={payment?.payment_type} />
                </div>
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  <CreditCard className="size-3" aria-hidden="true" />
                  Metode
                </p>
                <p className="mt-1 truncate font-medium text-slate-700">
                  {method}
                </p>
              </div>
              <div className="col-span-2 min-w-0 border-t border-slate-200/70 pt-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  <CalendarDays className="size-3" aria-hidden="true" />
                  Tanggal Bayar
                </p>
                <p className="font-mono-num mt-1 font-medium text-slate-700">
                  {formatDate(payment?.payment_date)}
                </p>
              </div>
            </div>

            {notes && (
              <p className="break-words rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                {notes}
              </p>
            )}

            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="h-10 w-full gap-1.5 px-2 text-xs"
                onClick={() => onDetail?.(payment)}
                disabled={!id}
              >
                <Eye className="size-4" aria-hidden="true" />
                Detail
              </Button>

              {isPending && (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    className="h-10 gap-1.5 bg-emerald-600 px-2 text-xs text-white hover:bg-emerald-700"
                    onClick={() => onAction?.(payment, "Confirmed")}
                    disabled={isActionPending}
                  >
                    <Check className="size-4" aria-hidden="true" />
                    Konfirmasi
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 gap-1.5 border-rose-200 px-2 text-xs text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    onClick={() => onAction?.(payment, "Rejected")}
                    disabled={isActionPending}
                  >
                    <X className="size-4" aria-hidden="true" />
                    Tolak
                  </Button>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default PaymentsMobileList;
