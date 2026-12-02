import { AlertTriangle, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

const STATUS_CONFIG = {
  work: {
    Baru: {
      label: "Baru",
      className: "border-blue-200 bg-blue-50 text-blue-700",
      dotClassName: "bg-blue-500",
    },
    Diproses: {
      label: "Diproses",
      className: "border-amber-200 bg-amber-50 text-amber-700",
      dotClassName: "bg-amber-500",
    },
    Selesai: {
      label: "Selesai",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dotClassName: "bg-emerald-500",
    },
  },
  payment_tx: {
    Pending: {
      label: "Pending",
      className: "border-amber-200 bg-amber-50 text-amber-700",
      dotClassName: "bg-amber-500",
    },
    Confirmed: {
      label: "Confirmed",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dotClassName: "bg-emerald-500",
    },
    Rejected: {
      label: "Rejected",
      className: "border-rose-200 bg-rose-50 text-rose-700",
      dotClassName: "bg-rose-500",
    },
  },
  payment_order: {
    "Belum Bayar": {
      label: "Belum Bayar",
      className: "border-rose-200 bg-rose-50 text-rose-700",
      dotClassName: "bg-rose-500",
    },
    DP: {
      label: "DP",
      className: "border-amber-200 bg-amber-50 text-amber-700",
      dotClassName: "bg-amber-500",
    },
    Lunas: {
      label: "Lunas",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dotClassName: "bg-emerald-500",
    },
  },
  deadline: {
    "Mendekati Deadline": {
      label: "Mendekati Deadline",
      className: "border-rose-200 bg-rose-50 text-rose-700",
      dotClassName: "bg-rose-500",
      icon: Clock,
    },
    Terlambat: {
      label: "Terlambat",
      className: "border-rose-200 bg-rose-50 text-rose-700",
      dotClassName: "bg-rose-500",
      icon: AlertTriangle,
    },
    Aman: {
      label: "Aman",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dotClassName: "bg-emerald-500",
    },
  },
};

const UNKNOWN_CONFIG = {
  label: "Status tidak diketahui",
  className: "border-slate-200 bg-slate-50 text-slate-600",
  dotClassName: "bg-slate-400",
};

/**
 * Badge status pill. Warna selalu disertai teks status yang jelas.
 * @param {"work"|"payment_tx"|"payment_order"|"deadline"} type
 * @param {string} status
 * @param {boolean} [showIcon=true] - titik 6px, atau ikon kecil untuk deadline
 * @param {string} [className]
 */
export function StatusBadge({
  type = "work",
  status,
  showIcon = true,
  className,
}) {
  const normalizedStatus =
    typeof status === "string" ? status.trim() : String(status ?? "");
  const config = STATUS_CONFIG[type]?.[normalizedStatus] ?? {
    ...UNKNOWN_CONFIG,
    label: normalizedStatus || UNKNOWN_CONFIG.label,
  };
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5",
        config.className,
        className,
      )}
    >
      {showIcon &&
        (Icon ? (
          <Icon className="size-3 shrink-0" aria-hidden="true" />
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              config.dotClassName,
            )}
          />
        ))}
      <span>{config.label}</span>
    </Badge>
  );
}

export default StatusBadge;
