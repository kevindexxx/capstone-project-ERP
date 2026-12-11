import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Ban,
  Copy,
  FileQuestion,
  Package,
  Pencil,
  ReceiptText,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";

import { OrderMockupGallery } from "@/components/orders/OrderMockupGallery";
import { OrderPaymentsSection } from "@/components/orders/OrderPaymentsSection";
import { OrderStatusCard } from "@/components/orders/OrderStatusCard";
import { OrderStatusTimeline } from "@/components/orders/OrderStatusTimeline";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useDeleteOrder, useOrderDetail } from "@/hooks/useOrders";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatDate, formatRupiah } from "@/utils/formatters";
import {
  getItemSubtotal,
  getOrderItemCount,
  getPaymentSnapshot,
  getSizeBreakdownEntries,
  getWhatsAppNumber,
} from "@/utils/orderDetail";
import { getDeadlineWarning, getOrderCode } from "@/utils/orderList";

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const succeeded = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!succeeded) throw new Error("Clipboard tidak tersedia.");
}

function BackLink() {
  return (
    <Link
      to="/orders"
      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      Kembali ke Daftar Pesanan
    </Link>
  );
}

function InfoItem({ label, children, className }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 min-w-0 text-sm text-slate-900">{children}</dd>
    </div>
  );
}

function SizePills({ value }) {
  const entries = getSizeBreakdownEntries(value);
  if (!entries.length) return null;

  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {entries.map((entry) => (
        <span
          key={entry.size}
          className="font-mono-num inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[10px] font-medium leading-4 text-neutral-800"
        >
          {entry.size} &times; {entry.quantity}
        </span>
      ))}
    </div>
  );
}

function OrderNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-card px-6 py-16 text-center shadow-sm">
      <div className="mb-5 inline-flex items-center justify-center rounded-2xl border border-amber-200/70 bg-amber-50 p-3.5 text-amber-600">
        <FileQuestion className="size-6 sm:size-7" aria-hidden="true" />
      </div>
      <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
        Pesanan tidak ditemukan
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
        Pesanan yang Anda cari tidak tersedia, mungkin sudah dinonaktifkan atau
        tautannya tidak lagi valid.
      </p>
      <Button asChild className="mt-6">
        <Link to="/orders">
          <ArrowLeft aria-hidden="true" />
          Kembali ke Daftar Pesanan
        </Link>
      </Button>
    </div>
  );
}

/**
 * Halaman detail pesanan: informasi pelanggan, rincian item, status
 * pengerjaan, ringkasan pembayaran, dan riwayat perubahan status.
 * Seluruh angka pembayaran berasal dari backend (payment_summary).
 */
export function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const detailQuery = useOrderDetail(id);
  const deleteOrder = useDeleteOrder();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const order = detailQuery.data?.data ?? null;
  const parsedError = detailQuery.isError
    ? parseApiError(detailQuery.error)
    : null;

  if (detailQuery.isLoading) {
    return (
      <div className="w-full space-y-5">
        <BackLink />
        <LoadingSkeleton preset="detail" />
      </div>
    );
  }

  if (parsedError?.status === 404) {
    return (
      <div className="w-full space-y-5">
        <BackLink />
        <OrderNotFound />
      </div>
    );
  }

  if (detailQuery.isError || !order) {
    return (
      <div className="w-full space-y-5">
        <BackLink />
        <ErrorState
          title="Gagal memuat detail pesanan"
          message={parsedError?.message}
          onRetry={() => detailQuery.refetch()}
          isRetrying={detailQuery.isFetching}
        />
      </div>
    );
  }

  const items = Array.isArray(order.items) ? order.items : [];
  const payment = getPaymentSnapshot(order);
  const deadlineWarning = getDeadlineWarning(order);
  const orderCode = getOrderCode(order);
  const contact =
    typeof order.customer_contact === "string"
      ? order.customer_contact.trim()
      : "";
  const whatsappNumber = getWhatsAppNumber(contact);
  const totalQuantity = getOrderItemCount(items);
  const hasItems = items.length > 0;

  const handleCopyContact = async () => {
    if (!contact) return;

    try {
      await copyToClipboard(contact);
      toast.success("Kontak pelanggan berhasil disalin.");
    } catch {
      toast.error("Gagal menyalin kontak. Silakan salin secara manual.");
    }
  };

  const handleDeleteConfirm = () => {
    if (!order.id || deleteOrder.isPending) return;

    deleteOrder.mutate(order.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate("/orders", { replace: true });
      },
    });
  };

  return (
    <div className="w-full space-y-5">
      <BackLink />

      <header className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono-num break-all text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {orderCode}
            </h1>
            <StatusBadge type="work" status={order.work_status} />
            <StatusBadge
              type="payment_order"
              status={payment.paymentStatus}
            />
            {deadlineWarning && (
              <StatusBadge type="deadline" status={deadlineWarning} />
            )}
          </div>
          <p className="text-sm leading-relaxed text-slate-500">
            Dibuat {formatDate(order.order_date)}
            <span aria-hidden="true"> · </span>
            {order.customer_name?.trim?.() || "Tanpa nama"}
            {order.order_channel ? (
              <>
                <span aria-hidden="true"> · </span>
                {order.order_channel}
              </>
            ) : null}
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3 xl:w-auto xl:shrink-0">
          <Button
            asChild
            variant="outline"
            className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <Link to={`/orders/${order.id}/edit`}>
              <Pencil aria-hidden="true" />
              Edit Pesanan
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <Link to={`/invoices/${order.id}`}>
              <ReceiptText aria-hidden="true" />
              Lihat Invoice
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full border-rose-200 bg-white text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            onClick={() => setDeleteOpen(true)}
          >
            <Ban aria-hidden="true" />
            Nonaktifkan
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="order-2 min-w-0 space-y-5 lg:order-1 lg:col-span-8">
          <section
            aria-labelledby="customer-info-title"
            className="overflow-hidden rounded-xl border border-slate-200/80 bg-card shadow-sm"
          >
            <div className="border-b border-slate-200/70 px-5 py-4">
              <h2
                id="customer-info-title"
                className="text-sm font-semibold tracking-tight text-slate-900"
              >
                Informasi Pelanggan &amp; Pesanan
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Data kontak dan detail pemesanan yang tercatat.
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-5 sm:grid-cols-2">
              <InfoItem label="Nama Pelanggan">
                <span className="font-medium">
                  {order.customer_name?.trim?.() || "—"}
                </span>
              </InfoItem>

              <InfoItem label="Kontak">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span className="font-mono-num break-all text-sm">
                    {contact || "—"}
                  </span>
                  {contact && (
                    <button
                      type="button"
                      onClick={handleCopyContact}
                      aria-label="Salin kontak pelanggan"
                      title="Salin kontak"
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
                    >
                      <Copy className="size-[18px]" aria-hidden="true" />
                    </button>
                  )}
                  {whatsappNumber && (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Hubungi pelanggan via WhatsApp"
                      title="Hubungi via WhatsApp"
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-emerald-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                    >
                      <FontAwesomeIcon
                        icon={faWhatsapp}
                        className="text-[18px]"
                        style={{ color: "rgb(0, 199, 50)" }}
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>
              </InfoItem>

              <InfoItem label="Segmen Pelanggan">
                {order.customer_segment || "—"}
              </InfoItem>

              <InfoItem label="Kanal Pemesanan">
                {order.order_channel || "—"}
              </InfoItem>

              <InfoItem label="Tanggal Pesanan">
                {formatDate(order.order_date)}
              </InfoItem>

              <InfoItem label="Deadline">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      deadlineWarning && "font-medium text-rose-700",
                    )}
                  >
                    {formatDate(order.deadline_date)}
                  </span>
                  {deadlineWarning && (
                    <StatusBadge
                      type="deadline"
                      status={deadlineWarning}
                      className="px-2 py-0 text-[10px] leading-5"
                    />
                  )}
                </div>
              </InfoItem>

              <InfoItem label="Metode Penyerahan">
                {order.delivery_method || "—"}
              </InfoItem>

              <InfoItem label="Catatan Umum" className="sm:col-span-2">
                <span className="block whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">
                  {typeof order.notes === "string" && order.notes.trim()
                    ? order.notes.trim()
                    : "Tidak ada catatan umum."}
                </span>
              </InfoItem>
            </dl>
          </section>

          <section
            aria-labelledby="order-items-title"
            className="overflow-hidden rounded-xl border border-slate-200/80 bg-card shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 px-5 py-4">
              <div className="min-w-0">
                <h2
                  id="order-items-title"
                  className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-900"
                >
                  <Package
                    className="size-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  Rincian Item Pesanan
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {hasItems
                    ? `${items.length} jenis produk · ${totalQuantity} pcs`
                    : "Belum ada item tercatat."}
                </p>
              </div>
            </div>

            {hasItems ? (
              <>
                <div className="hidden md:block">
                  <table className="w-full table-auto text-left text-[13px]">
                    <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th scope="col" className="px-4 py-2.5 font-semibold">
                          Produk
                        </th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">
                          Sumber Bahan
                        </th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">
                          Warna
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-2.5 text-right font-semibold"
                        >
                          Qty
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-2.5 text-right font-semibold"
                        >
                          Harga Satuan
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2.5 text-right font-semibold"
                        >
                          Subtotal
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((item, index) => (
                        <tr
                          key={item?.id ?? `${item?.product_type}-${index}`}
                          className="align-top transition-colors hover:bg-slate-50/60"
                        >
                          <td className="max-w-[16rem] px-4 py-3">
                            <p className="break-words font-medium text-slate-900">
                              {item?.product_type || "Produk tanpa nama"}
                            </p>
                            <SizePills value={item?.size_breakdown} />
                            {item?.item_notes && (
                              <p className="mt-1 break-words text-[11px] leading-relaxed text-slate-500">
                                {item.item_notes}
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-3 text-xs text-slate-600">
                            {item?.material_source || "—"}
                          </td>
                          <td className="px-3 py-3 text-xs text-slate-600">
                            {item?.color || "—"}
                          </td>
                          <td className="font-mono-num px-3 py-3 text-right text-xs font-medium text-slate-900">
                            {Number(item?.quantity) || 0}
                          </td>
                          <td className="font-mono-num px-3 py-3 text-right text-xs text-slate-600">
                            {formatRupiah(item?.unit_price)}
                          </td>
                          <td className="font-mono-num px-4 py-3 text-right text-xs font-semibold text-slate-900">
                            {formatRupiah(getItemSubtotal(item))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-slate-100 md:hidden">
                  {items.map((item, index) => (
                    <article
                      key={item?.id ?? `${item?.product_type}-${index}`}
                      className="px-5 py-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="break-words text-sm font-semibold text-slate-900">
                            {item?.product_type || "Produk tanpa nama"}
                          </h3>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {item?.material_source || "Sumber bahan —"}
                          </p>
                        </div>
                        <p className="font-mono-num shrink-0 text-sm font-semibold text-slate-900">
                          {formatRupiah(getItemSubtotal(item))}
                        </p>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span>
                          Warna:{" "}
                          <span className="font-medium text-slate-700">
                            {item?.color || "—"}
                          </span>
                        </span>
                        <span>
                          Qty:{" "}
                          <span className="font-mono-num font-medium text-slate-700">
                            {Number(item?.quantity) || 0}
                          </span>
                        </span>
                        <span>
                          Harga:{" "}
                          <span className="font-mono-num font-medium text-slate-700">
                            {formatRupiah(item?.unit_price)}
                          </span>
                        </span>
                      </div>

                      <SizePills value={item?.size_breakdown} />

                      {item?.item_notes && (
                        <p className="mt-2 break-words rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                          {item.item_notes}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                icon={Package}
                title="Rincian item belum tersedia"
                description="Pesanan ini belum memiliki item produk. Tambahkan item melalui halaman edit agar nilai pesanan dan invoice dapat dihitung."
                action={
                  <Button asChild variant="outline" className="w-full sm:w-auto">
                    <Link to={`/orders/${order.id}/edit`}>
                      <Pencil aria-hidden="true" />
                      Edit Pesanan
                    </Link>
                  </Button>
                }
                className="mx-5 my-5 px-4 py-9"
              />
            )}

            <div className="flex flex-col gap-1 border-t border-slate-200/70 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium text-slate-700">
                  Total Keseluruhan
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {totalQuantity} pcs dari {items.length} jenis produk
                </p>
              </div>
              <p className="font-mono-num text-lg font-bold tracking-tight text-slate-900">
                {formatRupiah(order.total_amount)}
              </p>
            </div>
          </section>

          <OrderMockupGallery
            mockups={order.mockup_urls || order.mockups || []}
            orderCode={orderCode}
          />

          <OrderPaymentsSection orderId={order.id} />

          <OrderStatusTimeline id={order.id} />
        </div>

        <aside className="order-1 min-w-0 space-y-5 lg:order-2 lg:col-span-4">
          <OrderStatusCard order={order} />
        </aside>
      </div>

      <ConfirmModal
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!open && !deleteOrder.isPending) setDeleteOpen(false);
        }}
        title="Nonaktifkan pesanan?"
        description={`Pesanan ${orderCode} akan dinonaktifkan sementara dan tidak tampil di daftar. Riwayat pembayaran serta data pesanan tetap tersimpan.`}
        confirmText="Ya, Nonaktifkan"
        cancelText="Batal"
        variant="destructive"
        isLoading={deleteOrder.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

export default OrderDetailPage;
