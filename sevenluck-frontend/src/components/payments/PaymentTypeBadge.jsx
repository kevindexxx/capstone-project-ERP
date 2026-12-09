import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

const PAYMENT_TYPE_STYLES = {
  DP: "border-neutral-300 bg-neutral-100 text-neutral-800",
  Pelunasan: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Lainnya: "border-slate-200 bg-slate-50 text-slate-600",
};

/**
 * Badge tipe transaksi pembayaran (DP / Pelunasan / Lainnya).
 * @param {string} [type]
 * @param {string} [className]
 */
export function PaymentTypeBadge({ type, className }) {
  const label = type || "Lainnya";

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full px-2 py-0 text-[10px] font-semibold leading-5",
        PAYMENT_TYPE_STYLES[label] ?? PAYMENT_TYPE_STYLES.Lainnya,
        className,
      )}
    >
      {label}
    </Badge>
  );
}

export default PaymentTypeBadge;
