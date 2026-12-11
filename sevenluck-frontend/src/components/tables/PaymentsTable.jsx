import { Link } from "react-router-dom";
import { Check, Eye, X } from "lucide-react";

import { PaymentTypeBadge } from "@/components/payments/PaymentTypeBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { formatDate, formatRupiah } from "@/utils/formatters";
import {
  getPaymentCustomerName,
  getPaymentId,
  getPaymentMethod,
  getPaymentOrderCode,
  getPaymentOrderId,
} from "@/utils/paymentList";

function compactBadgeClass(extraClassName) {
  return cn("px-2 py-0 text-[10px] leading-5", extraClassName);
}

function PaymentActions({
  payment,
  onDetail,
  onAction,
  isActionPending,
  align = "end",
}) {
  const isPending = payment?.payment_status === "Pending";
  const paymentId = getPaymentId(payment);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1",
        align === "end" && "justify-end",
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 gap-1 px-2 text-[11px] text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        onClick={() => onDetail?.(payment)}
        disabled={!paymentId}
      >
        <Eye className="size-3.5" aria-hidden="true" />
        Detail
      </Button>

      {isPending && (
        <>
          <Button
            type="button"
            size="sm"
            className="h-7 gap-1 bg-emerald-600 px-2 text-[11px] text-white shadow-xs hover:bg-emerald-700"
            onClick={() => onAction?.(payment, "Confirmed")}
            disabled={isActionPending}
          >
            <Check className="size-3.5" aria-hidden="true" />
            Konfirmasi
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 gap-1 border-rose-200 bg-white px-2 text-[11px] text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            onClick={() => onAction?.(payment, "Rejected")}
            disabled={isActionPending}
          >
            <X className="size-3.5" aria-hidden="true" />
            Tolak
          </Button>
        </>
      )}
    </div>
  );
}

/**
 * Tabel transaksi pembayaran untuk desktop (>= md).
 * @param {Array<object>} [payments=[]]
 * @param {(payment: object) => void} [onDetail]
 * @param {(payment: object, target: "Confirmed"|"Rejected") => void} [onAction]
 * @param {boolean} [isActionPending=false]
 */
export function PaymentsTable({
  payments = [],
  onDetail,
  onAction,
  isActionPending = false,
}) {
  return (
    <div className="hidden w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] table-auto text-left text-sm">
          <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-3 py-3 font-semibold lg:px-4">
                Tanggal Bayar
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Pesanan &amp; Pelanggan
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Tipe
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Metode
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-right font-semibold lg:px-4"
              >
                Nominal
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Status
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-right font-semibold lg:px-4"
              >
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((payment, index) => {
              const id = getPaymentId(payment);
              const orderId = getPaymentOrderId(payment);
              const orderCode = getPaymentOrderCode(payment);
              const customerName = getPaymentCustomerName(payment);
              const orderPath = orderId ? `/orders/${orderId}` : "/orders";

              return (
                <tr
                  key={id ?? `payment-${index}`}
                  className="align-middle transition-colors hover:bg-slate-50/80"
                >
                  <td className="whitespace-nowrap px-3 py-3.5 lg:px-4">
                    <p className="font-mono-num text-[13px] font-medium text-slate-900">
                      {formatDate(payment?.payment_date)}
                    </p>
                    {id && (
                      <p className="font-mono-num mt-0.5 text-[11px] text-slate-400">
                        #{id}
                      </p>
                    )}
                  </td>

                  <td className="max-w-[15rem] px-3 py-3.5">
                    <Link
                      to={orderPath}
                      className="font-mono-num block max-w-full truncate text-[13px] font-semibold text-neutral-800 underline-offset-2 hover:text-neutral-950 hover:underline"
                      title={orderCode}
                    >
                      {orderCode}
                    </Link>
                    <p
                      className="mt-0.5 truncate text-xs text-slate-500"
                      title={customerName}
                    >
                      {customerName}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5">
                    <PaymentTypeBadge type={payment?.payment_type} />
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-[13px] text-slate-700">
                    {getPaymentMethod(payment)}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-right lg:px-4">
                    <p className="font-mono-num text-[13px] font-semibold tabular-nums text-slate-900">
                      {formatRupiah(payment?.amount)}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5">
                    <StatusBadge
                      type="payment_tx"
                      status={payment?.payment_status}
                      className={compactBadgeClass()}
                    />
                  </td>

                  <td className="px-3 py-3.5 text-right lg:px-4">
                    <PaymentActions
                      payment={payment}
                      onDetail={onDetail}
                      onAction={onAction}
                      isActionPending={isActionPending}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentsTable;
