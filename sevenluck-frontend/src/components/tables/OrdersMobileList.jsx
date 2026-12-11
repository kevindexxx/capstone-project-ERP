import { Link } from "react-router-dom";
import {
  CalendarDays,
  Eye,
  Package,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { formatDate, formatRupiah } from "@/utils/formatters";
import {
  getDeadlineWarning,
  getOrderCode,
  getOrderId,
  getProductSummary,
  getTotalQuantity,
} from "@/utils/orderList";

/**
 * Card list pesanan untuk smartphone (360px–767px).
 * @param {Array<object>} [orders=[]]
 * @param {(order: object) => void} [onDeleteRequest]
 */
export function OrdersMobileList({ orders = [], onDeleteRequest }) {
  return (
    <div className="space-y-3 md:hidden">
      {orders.map((order, index) => {
        const id = getOrderId(order);
        const orderCode = getOrderCode(order);
        const deadlineWarning = getDeadlineWarning(order);
        const productSummary = getProductSummary(order);
        const totalQuantity = getTotalQuantity(order);
        const customerName = order?.customer_name?.trim?.() || "Tanpa nama";
        const customerContact =
          order?.customer_contact?.trim?.() || "Kontak belum diisi";
        const detailPath = id ? `/orders/${id}` : "/orders";
        const editPath = id ? `/orders/${id}/edit` : "/orders";

        return (
          <article
            key={id ?? `${orderCode}-${index}`}
            className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  to={detailPath}
                  className="font-mono-num block truncate text-sm font-semibold text-neutral-800 underline-offset-2 hover:text-neutral-950 hover:underline"
                  title={orderCode}
                >
                  {orderCode}
                </Link>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatDate(order?.order_date)}
                </p>
              </div>
              <StatusBadge type="work" status={order?.work_status} />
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
                <p
                  className="font-mono-num mt-0.5 truncate text-xs text-slate-500"
                  title={customerContact}
                >
                  {customerContact}
                </p>
              </div>
            </div>

            <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  <Package className="size-3.5" aria-hidden="true" />
                  Produk
                </p>
                <p
                  className="mt-1 truncate text-[13px] font-medium text-slate-700"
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
              </div>
              <p className="font-mono-num shrink-0 text-sm font-semibold text-slate-900">
                {formatRupiah(order?.total_amount)}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs">
                  <CalendarDays
                    className="size-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="text-slate-500">Deadline</span>
                  <span
                    className={cn(
                      "font-mono-num font-medium",
                      deadlineWarning ? "text-rose-600" : "text-slate-700",
                    )}
                  >
                    {formatDate(order?.deadline_date)}
                  </span>
                </p>
                <StatusBadge
                  type="payment_order"
                  status={order?.payment_status}
                />
              </div>
              {deadlineWarning && (
                <StatusBadge type="deadline" status={deadlineWarning} />
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <Button
                asChild
                variant="outline"
                className="h-10 gap-1.5 px-2 text-xs"
              >
                <Link to={detailPath}>
                  <Eye className="size-4" aria-hidden="true" />
                  Lihat
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-10 gap-1.5 px-2 text-xs"
              >
                <Link to={editPath}>
                  <Pencil className="size-4" aria-hidden="true" />
                  Edit
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!id}
                className="h-10 gap-1.5 border-rose-200 px-2 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                onClick={() => onDeleteRequest?.(order)}
                aria-label={`Hapus pesanan ${orderCode}`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Hapus
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default OrdersMobileList;
