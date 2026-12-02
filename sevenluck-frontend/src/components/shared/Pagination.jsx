import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

/**
 * Menentukan nomor halaman yang ditampilkan: maksimal 5 nomor di sekitar
 * halaman aktif, dengan elipsis bila halaman pertama/terakhir terpotong.
 */
function buildPageItems(page, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  let start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  start = Math.max(1, end - 4);

  const items = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index,
  );

  if (start > 1) items.unshift(1, "start-ellipsis");
  if (end < totalPages) items.push("end-ellipsis", totalPages);

  return items;
}

/**
 * Pagination reusable (Orders, Payments, Invoices).
 * @param {number} [page=1]
 * @param {number} [limit=10]
 * @param {number} [total=0]
 * @param {number} [totalPages=1]
 * @param {(page: number) => void} [onPageChange]
 * @param {string} [itemLabel="data"]
 */
export function Pagination({
  page = 1,
  limit = 10,
  total = 0,
  totalPages = 1,
  onPageChange,
  itemLabel = "data",
  className,
}) {
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);
  const safePage = Math.min(Math.max(1, Number(page) || 1), safeTotalPages);
  const safeTotal = Math.max(0, Number(total) || 0);
  const safeLimit = Math.max(1, Number(limit) || 1);

  const startItem = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const endItem = Math.min(safePage * safeLimit, safeTotal);
  const pageItems = buildPageItems(safePage, safeTotalPages);

  const goToPage = (nextPage) => {
    if (!onPageChange) return;
    const clamped = Math.min(Math.max(1, nextPage), safeTotalPages);
    if (clamped !== safePage) onPageChange(clamped);
  };

  return (
    <nav
      aria-label="Navigasi halaman"
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <p className="text-center text-xs text-slate-500 sm:text-left sm:text-sm">
        Menampilkan{" "}
        <span className="font-mono-num font-semibold text-slate-700">
          {startItem}–{endItem}
        </span>{" "}
        dari{" "}
        <span className="font-mono-num font-semibold text-slate-700">
          {safeTotal}
        </span>{" "}
        {itemLabel}
      </p>

      <div className="flex items-center justify-center gap-1.5 sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1 px-2.5 text-xs sm:text-sm"
          onClick={() => goToPage(safePage - 1)}
          disabled={safePage <= 1 || !onPageChange}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </Button>

        <div className="hidden items-center gap-1 sm:flex">
          {pageItems.map((item) =>
            typeof item === "number" ? (
              <Button
                key={item}
                type="button"
                variant={item === safePage ? "default" : "ghost"}
                size="icon"
                className={cn(
                  "font-mono-num size-8 text-xs",
                  item !== safePage && "text-slate-600 hover:bg-slate-100",
                )}
                onClick={() => goToPage(item)}
                aria-label={`Halaman ${item}`}
                aria-current={item === safePage ? "page" : undefined}
                disabled={!onPageChange}
              >
                {item}
              </Button>
            ) : (
              <span
                key={item}
                aria-hidden="true"
                className="px-1 text-xs text-slate-400"
              >
                …
              </span>
            ),
          )}
        </div>

        <span className="px-1 text-xs text-slate-500 sm:hidden">
          Halaman{" "}
          <span className="font-mono-num font-semibold text-slate-700">
            {safePage}
          </span>{" "}
          / {safeTotalPages}
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1 px-2.5 text-xs sm:text-sm"
          onClick={() => goToPage(safePage + 1)}
          disabled={safePage >= safeTotalPages || !onPageChange}
        >
          <span>Berikutnya</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

export default Pagination;
