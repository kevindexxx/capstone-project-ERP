import { isValidElement } from "react";
import { Inbox } from "lucide-react";

import { cn } from "@/utils/cn";

/**
 * Tampilan data kosong.
 * @param {React.ReactNode} [icon] - ikon kustom; default Inbox
 * @param {string} title
 * @param {string} description
 * @param {React.ReactNode} [action] - tombol/slot aksi opsional
 */
export function EmptyState({
  icon: Icon = Inbox,
  title = "Belum ada data",
  description = "Data yang Anda cari belum tersedia. Silakan coba lagi nanti.",
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-card px-6 py-14 text-center shadow-sm",
        className,
      )}
    >
      {Icon && (
        <div
          className={cn(
            "mb-5 inline-flex items-center justify-center rounded-2xl border border-slate-200/70 bg-slate-100/80 p-3.5 text-slate-500",
          )}
        >
          {isValidElement(Icon) ? (
            Icon
          ) : (
            <Icon className="size-6 sm:size-7" aria-hidden="true" />
          )}
        </div>
      )}

      <h3 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {description}
      </p>

      {action && (
        <div className="mt-6 flex w-full flex-col items-center gap-2.5 sm:w-auto sm:flex-row">
          {action}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
