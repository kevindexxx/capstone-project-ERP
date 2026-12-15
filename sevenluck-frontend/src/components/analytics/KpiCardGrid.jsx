import { HandCoins, ReceiptText, ShoppingCart, Wallet } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";
import { formatRupiah } from "@/utils/formatters";

const countFormatter = new Intl.NumberFormat("id-ID");

const KPI_META = [
  {
    key: "total_orders",
    title: "Total Orders",
    hint: "Pesanan tercatat pada periode ini",
    icon: ShoppingCart,
    iconClassName: "bg-neutral-100 text-neutral-800 ring-neutral-200",
    format: (value) => countFormatter.format(value),
  },
  {
    key: "total_order_value",
    title: "Total Order Value",
    hint: "Total nilai bruto pesanan",
    icon: ReceiptText,
    iconClassName: "bg-yellow-100 text-neutral-900 ring-yellow-200",
    format: formatRupiah,
  },
  {
    key: "payment_received",
    title: "Payment Received",
    hint: "Hanya transaksi Confirmed",
    icon: Wallet,
    iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    format: formatRupiah,
  },
  {
    key: "outstanding_payment",
    title: "Outstanding Payment",
    hint: "Sisa tagihan yang belum terbayar",
    icon: HandCoins,
    iconClassName: "bg-amber-50 text-amber-600 ring-amber-100",
    format: formatRupiah,
  },
];

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function KpiSkeletonCard() {
  return (
    <Card className="gap-0 border-neutral-200/80 bg-white py-0 shadow-xs">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-3 w-40 max-w-full" />
          </div>
          <Skeleton className="size-10 shrink-0 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Empat metrik utama FR-05. Nilai pesanan dan uang masuk sengaja dipisah agar
 * label tidak menyesatkan. Reusable untuk /dashboard dan /analytics.
 *
 * @param {object} props
 * @param {object} [props.summary] - hasil normalisasi useAnalyticsSummary
 * @param {boolean} [props.isLoading]
 * @param {string} [props.className]
 */
export function KpiCardGrid({ summary, isLoading = false, source = "combined", className }) {
  const kpi = summary?.kpi ?? {};
  const isCombined = source === "combined";
  const gridClassName = cn(
    "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4",
    className,
  );

  if (isLoading) {
    return (
      <div
        className={gridClassName}
        aria-busy="true"
        aria-label="Memuat metrik utama"
      >
        {KPI_META.map((item) => (
          <KpiSkeletonCard key={item.key} />
        ))}
      </div>
    );
  }

  const cards = KPI_META.map((item) => {
    if (!isCombined) return item;
    if (item.key === "total_orders") return { ...item, hint: "Total pesanan ERP + data historis DS" };
    if (item.key === "total_order_value") return { ...item, hint: "Nilai pesanan ERP + nominal tercatat historis DS" };
    if (item.key === "payment_received") return { ...item, hint: "Pembayaran terkonfirmasi ERP (Confirmed)" };
    if (item.key === "outstanding_payment") return { ...item, hint: "Sisa tagihan operasional ERP" };
    return item;
  });

  return (
    <div className={gridClassName} aria-label="Metrik utama dashboard">
      {cards.map(
        ({ key, title, hint, icon: Icon, iconClassName, format }) => {
          const value = format(toNumber(kpi[key]));

          return (
            <Card
              key={key}
              className="gap-0 border-neutral-200/80 bg-white py-0 shadow-xs transition-shadow hover:shadow-sm"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-neutral-500">{title}</p>
                    <p
                      className="font-mono-num mt-2 break-words text-2xl font-bold leading-tight tracking-tight text-neutral-900"
                      title={value}
                    >
                      {value}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                      {hint}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
                      iconClassName,
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="size-5" />
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        },
      )}
    </div>
  );
}

export default KpiCardGrid;
