import { Link } from "react-router-dom";
import { Printer } from "lucide-react";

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

function AmountCell({ value, className }) {
  return (
    <p
      className={cn(
        "font-mono-num whitespace-nowrap text-[13px] font-semibold tabular-nums",
        className,
      )}
    >
      {formatRupiah(value)}
    </p>
  );
}

/**
 * Tabel direktori invoice untuk desktop (>= md).
 * Satu baris merepresentasikan satu pesanan yang dapat dibuatkan invoice.
 *
 * @param {Array<object>} [orders=[]]
 */
export function InvoicesTable({ orders = [] }) {
  return (
    <div className="hidden w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] table-auto text-left text-sm">
          <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-3 py-3 font-semibold lg:px-4">
                Invoice
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Pesanan &amp; Pelanggan
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Tanggal
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-right font-semibold"
              >
                Total Tagihan
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-right font-semibold"
              >
                Dibayar
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-right font-semibold"
              >
                Sisa Tagihan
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
            {orders.map((order, index) => {
              const id = getOrderId(order);
              const orderCode = getOrderCode(order);
              const invoiceNumber = getInvoiceNumber(order);
              const customerName = getInvoiceCustomerName(order);
              const { total, paid, outstanding } = getInvoiceAmounts(order);
              const previewPath = id ? `/invoices/${id}` : "/invoices";
              const orderPath = id ? `/orders/${id}` : "/orders";

              return (
                <tr
                  key={id ?? `${orderCode}-${index}`}
                  className="align-middle transition-colors hover:bg-slate-50/80"
                >
                  <td className="whitespace-nowrap px-3 py-3.5 lg:px-4">
                    <Link
                      to={previewPath}
                      className="font-mono-num text-[13px] font-bold text-neutral-800 underline-offset-2 hover:text-neutral-950 hover:underline"
                      title={invoiceNumber}
                    >
                      {invoiceNumber}
                    </Link>
                  </td>

                  <td className="max-w-[14rem] px-3 py-3.5">
                    <Link
                      to={orderPath}
                      className="font-mono-num block max-w-full truncate text-[13px] font-medium text-slate-700 underline-offset-2 hover:text-neutral-700 hover:underline"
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
                    <p className="font-mono-num text-[13px] text-slate-700">
                      {formatDate(order?.order_date)}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-right">
                    <AmountCell value={total} className="text-slate-900" />
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-right">
                    <AmountCell
                      value={paid}
                      className={paid > 0 ? "text-emerald-700" : "text-slate-500"}
                    />
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-right">
                    <AmountCell
                      value={outstanding}
                      className={
                        outstanding > 0 ? "text-rose-700" : "text-slate-500"
                      }
                    />
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5">
                    <StatusBadge
                      type="payment_order"
                      status={order?.payment_status}
                      className="px-2 py-0 text-[10px] leading-5"
                    />
                  </td>

                  <td className="px-3 py-3.5 text-right lg:px-4">
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 border-neutral-300 bg-white px-2 text-[10px] text-neutral-800 hover:bg-neutral-100 hover:text-neutral-900"
                    >
                      <Link
                        to={previewPath}
                        aria-label={`Pratinjau dan cetak invoice ${invoiceNumber}`}
                      >
                        <Printer className="size-3" aria-hidden="true" />
                        Pratinjau &amp; Cetak
                      </Link>
                    </Button>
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

export default InvoicesTable;
