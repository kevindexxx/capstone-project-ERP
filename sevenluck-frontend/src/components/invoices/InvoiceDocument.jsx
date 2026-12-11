import { BUSINESS_INFO } from "@/constants/paymentOptions";
import { cn } from "@/utils/cn";
import { formatDate, formatDateTimeWIB, formatRupiah } from "@/utils/formatters";

function toAmount(value) {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function formatSizeBreakdown(value) {
  if (!value) return "";

  if (typeof value === "string") return value.trim();

  if (typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value)
      .filter(([, quantity]) => Number(quantity) > 0)
      .map(([size, quantity]) => `${size}: ${quantity}`)
      .join(" · ");
  }

  return "";
}

const PAYMENT_STAMP = {
  Lunas: {
    label: "LUNAS",
    className: "border-emerald-300 bg-emerald-50 text-emerald-700",
  },
  DP: {
    label: "DP",
    className: "border-amber-300 bg-amber-50 text-amber-700",
  },
  "Belum Bayar": {
    label: "BELUM BAYAR",
    className: "border-rose-300 bg-rose-50 text-rose-700",
  },
};

function PaymentStamp({ status }) {
  const config = PAYMENT_STAMP[status] ?? {
    label: typeof status === "string" && status.trim() ? status.toUpperCase() : "—",
    className: "border-slate-300 bg-slate-50 text-slate-600",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-md border-2 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]",
        config.className,
      )}
    >
      {config.label}
    </span>
  );
}

function InfoRow({ label, value, mono = false, strong = false }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd
        className={cn(
          "text-right",
          mono && "font-mono-num",
          strong ? "font-semibold text-slate-900" : "font-medium text-slate-700",
        )}
      >
        {value || "—"}
      </dd>
    </div>
  );
}

function ItemDetails({ item }) {
  const materialSource =
    typeof item?.material_source === "string"
      ? item.material_source.trim()
      : "";
  const color = typeof item?.color === "string" ? item.color.trim() : "";
  const sizeBreakdown = formatSizeBreakdown(item?.size_breakdown);
  const itemNotes =
    typeof item?.item_notes === "string" ? item.item_notes.trim() : "";

  if (!materialSource && !color && !sizeBreakdown && !itemNotes) return null;

  return (
    <ul className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-slate-500">
      {materialSource && (
        <li>
          <span className="font-medium text-slate-600">Bahan:</span>{" "}
          {materialSource}
        </li>
      )}
      {color && (
        <li>
          <span className="font-medium text-slate-600">Warna:</span> {color}
        </li>
      )}
      {sizeBreakdown && (
        <li>
          <span className="font-medium text-slate-600">Ukuran:</span>{" "}
          {sizeBreakdown}
        </li>
      )}
      {itemNotes && <li className="break-words">{itemNotes}</li>}
    </ul>
  );
}

function AmountRow({ label, value, tone = "default", emphasis = false }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt
        className={cn(
          "text-xs",
          emphasis ? "font-semibold text-slate-800" : "text-slate-500",
        )}
      >
        {label}
      </dt>
      <dd
        className={cn(
          "font-mono-num text-right tabular-nums",
          emphasis ? "text-base font-bold" : "text-[13px] font-semibold",
          tone === "default" && "text-slate-900",
          tone === "paid" && "text-emerald-700",
          tone === "outstanding" && "text-rose-700",
          tone === "settled" && "text-slate-700",
        )}
      >
        {formatRupiah(value)}
      </dd>
    </div>
  );
}

function getConfirmedPayments(invoice) {
  const raw = Array.isArray(invoice?.payments)
    ? invoice.payments
    : Array.isArray(invoice?.payment_history)
      ? invoice.payment_history
      : [];

  return raw.filter((payment) => payment?.payment_status === "Confirmed");
}

/**
 * Dokumen invoice presentational. Semua nomor invoice, item, dan nominal berasal
 * dari response GET /orders/:id/invoice agar konsisten dengan data backend.
 * Identitas bisnis memakai BUSINESS_INFO sebagai fallback.
 *
 * @param {object} props
 * @param {object} props.invoice
 */
export function InvoiceDocument({ invoice }) {
  const business =
    invoice?.business && typeof invoice.business === "object"
      ? invoice.business
      : {};
  const customer =
    invoice?.customer && typeof invoice.customer === "object"
      ? invoice.customer
      : {};
  const payment =
    invoice?.payment && typeof invoice.payment === "object"
      ? invoice.payment
      : {};
  const items = Array.isArray(invoice?.items) ? invoice.items : [];

  const businessName = business.name?.trim?.() || BUSINESS_INFO.name;
  const businessTagline = BUSINESS_INFO.tagline;
  const businessContact = business.contact?.trim?.() || BUSINESS_INFO.contact;
  const businessAddress = business.address?.trim?.() || BUSINESS_INFO.address;

  const invoiceNumber = invoice?.invoice_number || "—";
  const customerName =
    customer.name?.trim?.() ||
    invoice?.customer_name?.trim?.() ||
    "Tanpa nama";
  const customerContact =
    customer.contact?.trim?.() || invoice?.customer_contact?.trim?.() || "";
  const customerSegment = customer.segment?.trim?.() || "";
  const deliveryMethod =
    customer.delivery_method?.trim?.() ||
    invoice?.delivery_method?.trim?.() ||
    invoice?.order?.delivery_method?.trim?.() ||
    "";

  const totalAmount = toAmount(payment.total_amount);
  const totalPaid = toAmount(payment.total_paid);
  const outstanding = toAmount(payment.outstanding);
  const notes = typeof invoice?.notes === "string" ? invoice.notes.trim() : "";
  const confirmedPayments = getConfirmedPayments(invoice);
  const printedAt = formatDateTimeWIB(new Date());

  return (
    <article className="mx-auto w-full max-w-[820px] rounded-xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10 print:max-w-none print:rounded-none print:border-0 print:shadow-none print:p-0">
      <div className="space-y-6 print:space-y-4">
        <header className="flex flex-col gap-6 break-inside-avoid border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-neutral-950 text-base font-bold tracking-tight text-white shadow-xs">
              SL
            </span>
            <div className="min-w-0">
              <p className="break-words text-base font-bold uppercase tracking-[0.12em] text-slate-900">
                {businessName}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-neutral-700">
                {businessTagline}
              </p>
              <address className="mt-2 space-y-0.5 break-words text-[11px] not-italic leading-relaxed text-slate-500">
                {businessContact && <p>{businessContact}</p>}
                {businessAddress && <p>{businessAddress}</p>}
              </address>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-2 sm:items-end sm:text-right">
            <p className="text-2xl font-black uppercase tracking-[0.2em] text-slate-900">
              Invoice
            </p>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Nomor Invoice
              </p>
              <p className="font-mono-num mt-0.5 break-all text-sm font-bold text-neutral-800">
                {invoiceNumber}
              </p>
            </div>
            <div className="flex sm:justify-end">
              <PaymentStamp status={payment.payment_status} />
            </div>
          </div>
        </header>

        <div className="grid gap-4 break-inside-avoid sm:grid-cols-2">
          <section className="min-w-0 rounded-lg border border-slate-200/90 bg-slate-50/60 p-4">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Ditagihkan Kepada
            </h2>
            <p className="mt-2 break-words text-sm font-semibold text-slate-900">
              {customerName}
            </p>
            {customerContact && (
              <p className="font-mono-num mt-1 break-words text-xs text-slate-600">
                {customerContact}
              </p>
            )}
            {(customerSegment || deliveryMethod) && (
              <dl className="mt-2 space-y-1 text-xs">
                {customerSegment && (
                  <InfoRow label="Segmen" value={customerSegment} />
                )}
                {deliveryMethod && (
                  <InfoRow label="Penyerahan" value={deliveryMethod} />
                )}
              </dl>
            )}
          </section>

          <section className="min-w-0 rounded-lg border border-slate-200/90 bg-slate-50/60 p-4">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Detail Dokumen
            </h2>
            <dl className="mt-2 space-y-1.5 text-xs">
              <InfoRow
                label="Kode Pesanan"
                value={invoice?.order_code}
                mono
                strong
              />
              <InfoRow
                label="Tanggal Invoice"
                value={formatDate(invoice?.invoice_date)}
                mono
              />
              <InfoRow
                label="Tenggat Pengerjaan"
                value={formatDate(invoice?.deadline_date)}
                mono
              />
            </dl>
          </section>
        </div>

        <section aria-labelledby="invoice-items-title">
          <h2
            id="invoice-items-title"
            className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400"
          >
            Rincian Item
          </h2>

          <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200/90 print:overflow-visible">
            <table className="w-full min-w-[560px] table-auto text-left text-xs print:min-w-0">
              <thead className="border-b border-slate-200/90 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    Deskripsi Produk
                  </th>
                  <th
                    scope="col"
                    className="w-14 px-3 py-2.5 text-center font-semibold"
                  >
                    Qty
                  </th>
                  <th
                    scope="col"
                    className="w-32 px-3 py-2.5 text-right font-semibold"
                  >
                    Harga Satuan
                  </th>
                  <th
                    scope="col"
                    className="w-32 px-3 py-2.5 text-right font-semibold"
                  >
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-6 text-center text-xs text-slate-500"
                    >
                      Tidak ada rincian produk.
                    </td>
                  </tr>
                ) : (
                  items.map((item, index) => (
                    <tr
                      key={item?.id ?? `invoice-item-${index}`}
                      className="break-inside-avoid align-top"
                    >
                      <td className="px-3 py-3">
                        <p className="break-words font-medium text-slate-900">
                          {item?.product_type || "Produk"}
                        </p>
                        <ItemDetails item={item} />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className="font-mono-num font-semibold tabular-nums text-slate-700">
                          {item?.quantity ?? 0}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <span className="font-mono-num whitespace-nowrap tabular-nums text-slate-700">
                          {formatRupiah(item?.unit_price)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <span className="font-mono-num whitespace-nowrap font-semibold tabular-nums text-slate-900">
                          {formatRupiah(item?.subtotal)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-5 break-inside-avoid border-t border-slate-200 pt-5 sm:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Catatan Pembayaran
            </h2>
            <p className="mt-2 whitespace-pre-line break-words text-xs leading-relaxed text-slate-600">
              {notes || "Tidak ada catatan tambahan dari pesanan."}
            </p>

            {confirmedPayments.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {confirmedPayments.slice(0, 5).map((item, index) => (
                  <li
                    key={item?.id ?? `confirmed-payment-${index}`}
                    className="flex items-baseline justify-between gap-3 rounded-md border border-slate-200/80 bg-slate-50/50 px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="min-w-0 break-words text-slate-600">
                      <span className="font-mono-num">
                        {formatDate(item?.payment_date || item?.created_at)}
                      </span>
                      <span className="text-slate-400"> · </span>
                      {[item?.payment_type, item?.payment_method]
                        .filter(Boolean)
                        .join(" / ") || "Pembayaran"}
                    </span>
                    <span className="font-mono-num shrink-0 font-semibold tabular-nums text-emerald-700">
                      {formatRupiah(item?.amount)}
                    </span>
                  </li>
                ))}
                {confirmedPayments.length > 5 && (
                  <li className="text-[11px] text-slate-400">
                    +{confirmedPayments.length - 5} transaksi terkonfirmasi
                    lainnya
                  </li>
                )}
              </ul>
            )}

            <p className="mt-3 rounded-md border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-[10px] leading-relaxed text-slate-500">
              Total dibayar hanya menghitung transaksi yang telah{" "}
              <span className="font-semibold text-slate-700">
                terkonfirmasi
              </span>
              . Sisa tagihan dihitung otomatis dari data pembayaran terbaru.
            </p>
          </div>

          <dl className="w-full self-start space-y-2.5 rounded-lg border border-slate-200/90 bg-slate-50/70 px-4 py-4 sm:w-80">
            <AmountRow label="Total Pesanan" value={totalAmount} />
            <AmountRow
              label="Pembayaran Terkonfirmasi"
              value={totalPaid}
              tone="paid"
            />
            <div className="border-t-2 border-slate-300 pt-2.5">
              <AmountRow
                label="Sisa Tagihan"
                value={outstanding}
                tone={outstanding > 0 ? "outstanding" : "settled"}
                emphasis
              />
            </div>
          </dl>
        </section>

        <footer className="flex flex-col gap-2 border-t border-slate-200 pt-4 text-[10px] leading-relaxed text-slate-400 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <p className="max-w-md break-words">
            Terima kasih telah mempercayakan pesanan Anda kepada{" "}
            <span className="font-semibold text-slate-600">
              {businessName}
            </span>
            . Kami senang dapat menjadi bagian dari kebutuhan apparel Anda.
            {invoice?.dynamic && (
              <span className="mt-1 block">
                Dokumen dinamis — mengikuti data pesanan dan pembayaran terbaru.
              </span>
            )}
          </p>
          <p className="shrink-0 sm:text-right">
            Dicetak pada{" "}
            <span className="font-mono-num whitespace-nowrap text-slate-500">
              {printedAt}
            </span>
          </p>
        </footer>
      </div>
    </article>
  );
}

export default InvoiceDocument;
