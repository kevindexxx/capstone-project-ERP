import {
  BadgeCheck,
  Package,
  ShoppingCart,
  Users,
  Wallet,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";
import { formatRupiah } from "@/utils/formatters";

const countFormatter = new Intl.NumberFormat("id-ID");

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function KpiSkeletonCard({ className }) {
  return (
    <Card
      className={cn(
        "gap-0 border-neutral-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-7 w-40 max-w-full" />
            <Skeleton className="h-3 w-48 max-w-full" />
          </div>
          <Skeleton className="size-10 shrink-0 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Lima KPI wajib mode "Data Historis DS".
 * Nominal tercatat dan nominal tervalidasi sengaja dipisah agar tidak
 * menyesatkan (dataset anomali tetap dihitung di nominal tercatat).
 */
export function HistoricalKpiCardGrid({
  summary,
  isLoading = false,
  className,
}) {
  const kpi = summary?.historical_kpi ?? {};
  const gridClassName = cn(
    "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6",
    className,
  );

  if (isLoading) {
    return (
      <div
        className={gridClassName}
        aria-busy="true"
        aria-label="Memuat metrik historis"
      >
        <KpiSkeletonCard className="sm:col-span-1 lg:col-span-2" />
        <KpiSkeletonCard className="sm:col-span-1 lg:col-span-2" />
        <KpiSkeletonCard className="sm:col-span-2 lg:col-span-2" />
        <KpiSkeletonCard className="sm:col-span-1 lg:col-span-3" />
        <KpiSkeletonCard className="sm:col-span-1 lg:col-span-3" />
      </div>
    );
  }

  const cards = [
    {
      key: "total_orders",
      title: "Total Pesanan Historis",
      value: countFormatter.format(toNumber(kpi.total_orders)),
      subtitle: "Seluruh transaksi tercatat di dataset awal",
      icon: ShoppingCart,
      iconClassName: "bg-neutral-100 text-neutral-800 ring-neutral-200",
      className: "sm:col-span-1 lg:col-span-2",
    },
    {
      key: "total_quantity",
      title: "Total Kuantitas",
      value: `${countFormatter.format(toNumber(kpi.total_quantity))} pcs`,
      subtitle: "Total unit produk pada dataset historis",
      icon: Package,
      iconClassName: "bg-neutral-100 text-neutral-800 ring-neutral-200",
      className: "sm:col-span-1 lg:col-span-2",
    },
    {
      key: "unique_customers",
      title: "Pelanggan Unik",
      value: countFormatter.format(toNumber(kpi.unique_customers)),
      subtitle: "Jumlah pelanggan berbeda tercatat",
      icon: Users,
      iconClassName: "bg-neutral-100 text-neutral-800 ring-neutral-200",
      className: "sm:col-span-2 lg:col-span-2",
    },
    {
      key: "recorded_revenue",
      title: "Nominal Transaksi Tercatat",
      value: formatRupiah(toNumber(kpi.recorded_revenue)),
      subtitle: "Dataset awal (termasuk data anomali)",
      icon: Wallet,
      iconClassName: "bg-amber-50 text-amber-700 ring-amber-100",
      badge: "Termasuk anomali",
      className: "sm:col-span-1 lg:col-span-3",
    },
    {
      key: "validated_revenue",
      title: "Nominal Lolos Validasi Sistem",
      value: formatRupiah(toNumber(kpi.validated_revenue)),
      subtitle: `${countFormatter.format(
        toNumber(kpi.verified_records_count),
      )} data bersih tervalidasi`,
      icon: BadgeCheck,
      iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
      badge: "Tervalidasi",
      className: "sm:col-span-1 lg:col-span-3",
    },
  ];

  return (
    <div className={gridClassName} aria-label="Metrik historis Data Science">
      {cards.map(
        ({
          key,
          title,
          value,
          subtitle,
          icon: Icon,
          iconClassName,
          badge,
          className: cardClassName,
        }) => (
          <Card
            key={key}
            className={cn(
              "min-w-0 gap-0 border-neutral-200/80 bg-white py-0 shadow-xs transition-shadow hover:shadow-sm",
              cardClassName,
            )}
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
                  {badge && (
                    <span
                      className={cn(
                        "mt-2 inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        key === "validated_revenue"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700",
                      )}
                    >
                      {badge}
                    </span>
                  )}
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                    {subtitle}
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
        ),
      )}
    </div>
  );
}

export default HistoricalKpiCardGrid;
