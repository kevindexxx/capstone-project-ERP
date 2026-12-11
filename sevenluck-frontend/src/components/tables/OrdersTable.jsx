import { Link } from "react-router-dom";
import {
  CalendarDays,
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/utils/cn";
import { formatDate, formatRupiah } from "@/utils/formatters";
import {
  getDeadlineWarning,
  getOrderCode,
  getOrderId,
  getProductSummary,
  getTotalQuantity,
} from "@/utils/orderList";

function compactBadgeClass(extraClassName) {
  return cn("px-2 py-0 text-[10px] leading-5", extraClassName);
}

/**
 * Tabel daftar pesanan untuk desktop (>= md).
 * @param {Array<object>} [orders=[]]
 * @param {(order: object) => void} [onDeleteRequest]
 */
export function OrdersTable({ orders = [], onDeleteRequest }) {
  return (
    <div className="hidden w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] table-auto text-left text-sm">
        <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500">
          <tr>
            <th scope="col" className="px-3 py-3 font-semibold lg:px-4">
              Pesanan
            </th>
            <th scope="col" className="px-3 py-3 font-semibold">
              Pelanggan
            </th>
            <th scope="col" className="px-3 py-3 font-semibold">
              Produk
            </th>
            <th scope="col" className="px-3 py-3 font-semibold">
              Deadline
            </th>
            <th
              scope="col"
              className="px-3 py-3 text-right font-semibold lg:px-4"
            >
              Total &amp; Pembayaran
            </th>
            <th scope="col" className="w-12 px-2 py-3">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order, index) => {
            const id = getOrderId(order);
            const orderCode = getOrderCode(order);
            const deadlineWarning = getDeadlineWarning(order);
            const productSummary = getProductSummary(order);
            const totalQuantity = getTotalQuantity(order);
            const customerName =
              order?.customer_name?.trim?.() || "Tanpa nama";
            const customerContact =
              order?.customer_contact?.trim?.() || "Kontak belum diisi";
            const detailPath = id ? `/orders/${id}` : "/orders";
            const editPath = id ? `/orders/${id}/edit` : "/orders";

            return (
              <tr
                key={id ?? `${orderCode}-${index}`}
                className="transition-colors hover:bg-slate-50/80"
              >
                <td className="max-w-[13rem] px-3 py-3.5 align-middle lg:px-4">
                  <Link
                    to={detailPath}
                    className="font-mono-num block max-w-full truncate text-[13px] font-semibold text-neutral-800 underline-offset-2 hover:text-neutral-950 hover:underline"
                    title={orderCode}
                  >
                    {orderCode}
                  </Link>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <CalendarDays
                        className="size-3 shrink-0"
                        aria-hidden="true"
                      />
                      {formatDate(order?.order_date)}
                    </span>
                    <StatusBadge
                      type="work"
                      status={order?.work_status}
                      className={compactBadgeClass()}
                    />
                  </div>
                </td>

                <td className="max-w-[8rem] px-3 py-3.5 align-middle lg:max-w-[12rem]">
                  <p
                    className="truncate font-medium text-slate-900"
                    title={customerName}
                  >
                    {customerName}
                  </p>
                  <p
                    className="font-mono-num mt-0.5 truncate text-xs text-slate-500"
                    title={customerContact}
                  >
                    {customerContact}
                  </p>
                </td>

                <td className="max-w-[9rem] px-3 py-3.5 align-middle lg:max-w-[14rem]">
                  <p
                    className="truncate text-[13px] text-slate-700"
                    title={productSummary}
                  >
                    {productSummary}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    <span className="font-mono-num font-medium text-slate-700">
                      {totalQuantity}
                    </span>{" "}
                    pcs
                  </p>
                </td>

                <td className="whitespace-nowrap px-3 py-3.5 align-middle">
                  <p
                    className={cn(
                      "font-mono-num text-[13px] font-medium",
                      deadlineWarning ? "text-rose-600" : "text-slate-700",
                    )}
                  >
                    {formatDate(order?.deadline_date)}
                  </p>
                  {deadlineWarning && (
                    <StatusBadge
                      type="deadline"
                      status={deadlineWarning}
                      className={compactBadgeClass("mt-1.5")}
                    />
                  )}
                </td>

                <td className="whitespace-nowrap px-3 py-3.5 text-right align-middle lg:px-4">
                  <p className="font-mono-num text-[13px] font-semibold text-slate-900">
                    {formatRupiah(order?.total_amount)}
                  </p>
                  <div className="mt-1.5 flex justify-end">
                    <StatusBadge
                      type="payment_order"
                      status={order?.payment_status}
                      className={compactBadgeClass()}
                    />
                  </div>
                </td>

                <td className="px-2 py-3.5 text-right align-middle">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        aria-label={`Aksi untuk pesanan ${orderCode}`}
                      >
                        <MoreHorizontal
                          className="size-4"
                          aria-hidden="true"
                        />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem asChild>
                        <Link to={detailPath}>
                          <Eye aria-hidden="true" />
                          Lihat Detail
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to={editPath}>
                          <Pencil aria-hidden="true" />
                          Edit Pesanan
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        disabled={!id}
                        onSelect={() => onDeleteRequest?.(order)}
                      >
                        <Trash2 aria-hidden="true" />
                        Hapus Pesanan
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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

export default OrdersTable;
