import { Link } from "react-router-dom";
import { CalendarDays, Printer, UserRound } from "lucide-react";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { formatDate, formatRupiah } from "@/utils/formatters";
import {
  getInvoiceAmounts,
  getInvoiceCustomerName,
  getInvoiceNumber,
} from "@/utils/invoiceList";
import { getOrderCode, getOrderId } from "@/utils/orderList";

/**
 * Card list direktori invoice untuk mobile (360px–767px).
 * @param {Array<object>} [orders=[]]
 */
export function InvoicesMobileList({ orders = [] }) {
  return (
    <div className="space-y-3 md:hidden">
      {orders.map((order, index) => {
        const id = getOrderId(order);
        const orderCode = getOrderCode(order);
        const invoiceNumber = getInvoiceNumber(order);
        const customerName = getInvoiceCustomerName(order);
        const { total, paid, outstanding } = getInvoiceAmounts(order);
        const previewPath = id ? `/invoices/${id}` : "/invoices";
        const orderPath = id ? `/orders/${id}` : "/orders";

        return (
          <article
            key={id ?? `${orderCode}-mobile-${index}`}
            className="min-w-0 space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  to={previewPath}
                  className="font-mono-num block break-words text-sm font-bold text-neutral-800 underline-offset-2 hover:text-neutral-950 hover:underline"
                  title={invoiceNumber}
                >
                  {invoiceNumber}
                </Link>
                <Link
                  to={orderPath}
                  className="font-mono-num mt-1 block truncate text-xs text-slate-500 underline-offset-2 hover:text-neutral-700 hover:underline"
                  title={orderCode}
                >
                  {orderCode}
                </Link>
              </div>
              <StatusBadge
                type="payment_order"
                status={order?.payment_status}
                className="shrink-0"
              />
            </div>

            <div className="flex items-start gap-2 border-t border-slate-100 pt-3">
              <UserRound
                className="mt-0.5 size-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p
                  className="truncate text-sm font-medium text-slate-900"
                  title={customerName}
                >
                  {customerName}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  {formatDate(order?.order_date)}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                Total Tagihan
              </p>
              <p className="font-mono-num mt-1 text-xl font-bold tabular-nums text-slate-900">
                {formatRupiah(total)}
              </p>

              <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200/70 pt-3">
                <div className="min-w-0">
                  <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    Sudah Dibayar
                  </dt>
                  <dd
                    className={cn(
                      "font-mono-num mt-0.5 break-words text-[13px] font-semibold tabular-nums",
                      paid > 0 ? "text-emerald-700" : "text-slate-600",
                    )}
                  >
                    {formatRupiah(paid)}
                  </dd>
                </div>
                <div className="min-w-0 border-l border-slate-200/70 pl-2">
                  <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    Sisa Tagihan
                  </dt>
                  <dd
                    className={cn(
                      "font-mono-num mt-0.5 break-words text-[13px] font-semibold tabular-nums",
                      outstanding > 0 ? "text-rose-700" : "text-slate-600",
                    )}
                  >
                    {formatRupiah(outstanding)}
                  </dd>
                </div>
              </dl>
            </div>

            <Button
              asChild
              className="h-10 w-full gap-1.5 bg-neutral-950 text-xs text-white hover:bg-neutral-800"
            >
              <Link
                to={previewPath}
                aria-label={`Pratinjau dan cetak invoice ${invoiceNumber}`}
              >
                <Printer className="size-4" aria-hidden="true" />
                Pratinjau &amp; Cetak
              </Link>
            </Button>
          </article>
        );
      })}
    </div>
  );
}

export default InvoicesMobileList;
