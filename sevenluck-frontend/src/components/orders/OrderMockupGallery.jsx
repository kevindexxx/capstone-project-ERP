import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Images,
  ZoomIn,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ABSOLUTE_URL_PATTERN = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

const MOCKUP_BASE_ORIGIN = (() => {
  const base =
    typeof import.meta.env.VITE_API_BASE_URL === "string"
      ? import.meta.env.VITE_API_BASE_URL.trim()
      : "";

  // Base relatif (mis. `/api/v1`) memanfaatkan proxy dev, jadi cukup path apa adanya.
  if (!base || base.startsWith("/")) return "";

  try {
    return new URL(base).origin;
  } catch {
    return "";
  }
})();

/**
 * Normalisasi URL mockup:
 * - `http://`, `https://`, `blob:`, `data:`, dan protocol-relative (`//`) dibiarkan.
 * - Path relatif seperti `/uploads/mockups/...` ditempel ke origin `VITE_API_BASE_URL`.
 */
function resolveMockupUrl(url) {
  if (typeof url !== "string") return "";
  const value = url.trim();
  if (!value) return "";
  if (ABSOLUTE_URL_PATTERN.test(value)) return value;
  if (!MOCKUP_BASE_ORIGIN) return value;

  try {
    return new URL(value, `${MOCKUP_BASE_ORIGIN}/`).toString();
  } catch {
    return value;
  }
}

function handleImageError(event) {
  const image = event.currentTarget;
  if (!image) return;

  // Cegah onerror berulang bila browser mencoba memuat ulang gambar yang sama.
  image.onerror = null;
  image.style.display = "none";

  const container = image.parentElement;
  if (!container) return;

  const fallback =
    container.querySelector('[data-mockup-fallback="true"]') ||
    (image.nextElementSibling?.matches?.('[data-mockup-fallback="true"]')
      ? image.nextElementSibling
      : null);

  if (!fallback) return;

  fallback.classList.remove("hidden");
  fallback.classList.add("flex");
}

function normalizeMockupItems(mockups) {
  if (!Array.isArray(mockups)) return [];

  return mockups
    .map((item, index) => {
      if (typeof item === "string") {
        const url = resolveMockupUrl(item);
        if (!url) return null;
        const filenameFromUrl = decodeURIComponent(
          url.split("/").pop()?.split("?")[0] || `mockup-${index + 1}`,
        );
        return {
          id: `${url}-${index}`,
          url,
          filename: filenameFromUrl,
        };
      }

      if (!item || typeof item !== "object") return null;
      const url = resolveMockupUrl(item.url);
      if (!url) return null;

      const filename =
        typeof item.filename === "string" && item.filename.trim()
          ? item.filename.trim()
          : decodeURIComponent(url.split("/").pop()?.split("?")[0] || `mockup-${index + 1}`);

      return {
        id: item.id ?? `${url}-${index}`,
        url,
        filename,
      };
    })
    .filter(Boolean);
}

export function OrderMockupGallery({ mockups = [], orderCode = "" }) {
  const items = useMemo(() => normalizeMockupItems(mockups), [mockups]);
  const [activeIndex, setActiveIndex] = useState(null);

  const isOpen = activeIndex !== null && items[activeIndex];
  const activeItem = isOpen ? items[activeIndex] : null;
  const total = items.length;
  const canNavigate = total > 1;

  const openAt = (index) => {
    if (!items[index]) return;
    setActiveIndex(index);
  };

  const close = () => setActiveIndex(null);

  const goPrev = () => {
    if (!canNavigate) return;
    setActiveIndex((prev) => {
      if (prev === null) return 0;
      return (prev - 1 + total) % total;
    });
  };

  const goNext = () => {
    if (!canNavigate) return;
    setActiveIndex((prev) => {
      if (prev === null) return 0;
      return (prev + 1) % total;
    });
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, canNavigate, total]);

  useEffect(() => {
    if (activeIndex !== null && activeIndex >= total) {
      setActiveIndex(total > 0 ? total - 1 : null);
    }
  }, [activeIndex, total]);

  return (
    <>
      <section
        aria-labelledby="order-mockups-title"
        className="overflow-hidden rounded-xl border border-slate-200/80 bg-card shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="order-mockups-title"
              className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-900"
            >
              <ImageIcon
                className="size-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              Mockup Desain Baju
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Referensi visual untuk tim produksi
              {orderCode ? ` · ${orderCode}` : ""}.
            </p>
          </div>

          {total > 0 && (
            <Badge
              variant="outline"
              className="shrink-0 border-slate-200 bg-slate-50 font-mono-num text-[10px] font-medium text-slate-600"
            >
              {total} Gambar
            </Badge>
          )}
        </div>

        {total === 0 ? (
          <EmptyState
            icon={Images}
            title="Belum ada mockup desain"
            description="Belum ada gambar mockup desain yang dilampirkan pada pesanan ini."
            className="mx-5 my-5 border-slate-200/80 bg-slate-50/40 px-4 py-8 shadow-none"
          />
        ) : (
          <div className="px-5 py-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openAt(index)}
                  className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 text-left shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
                  aria-label={`Buka mockup ${index + 1}${item.filename ? `: ${item.filename}` : ""}`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    <img
                      src={item.url}
                      alt={item.filename || `Mockup desain ${index + 1}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                      onError={handleImageError}
                    />
                    <div
                      data-mockup-fallback="true"
                      className="absolute inset-0 hidden flex-col items-center justify-center gap-2 bg-slate-100 px-3 text-center text-slate-400"
                    >
                      <ImageIcon className="size-7" aria-hidden="true" />
                      <p className="text-[11px] font-medium leading-relaxed">Gambar tidak dapat dimuat</p>
                    </div>

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent opacity-80" />

                    <span className="font-mono-num absolute left-2 top-2 inline-flex items-center rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      #{index + 1}
                    </span>

                    <span className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-md border border-white/70 bg-white/90 text-slate-600 opacity-0 shadow-xs transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      <ZoomIn className="size-3.5" aria-hidden="true" />
                    </span>

                    <div className="absolute inset-x-0 bottom-0 px-2.5 py-2">
                      <p className="truncate text-[11px] font-medium text-white/95">
                        {item.filename || `Mockup ${index + 1}`}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
        <DialogContent className="max-w-5xl gap-0 overflow-hidden border-slate-200/80 bg-white p-0 sm:p-0">
          <DialogHeader className="border-b border-slate-200/70 px-4 py-4 pr-12 sm:px-5">
            <div className="flex flex-wrap items-center gap-2 pr-2">
              <DialogTitle className="text-base text-slate-900">
                Preview Mockup Desain
              </DialogTitle>
              {activeIndex !== null && (
                <span className="font-mono-num inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  Mockup {activeIndex + 1} dari {total}
                </span>
              )}
            </div>
            <DialogDescription className="truncate text-xs text-slate-500">
              {activeItem?.filename || "Gambar mockup desain pesanan"}
              {orderCode ? ` • ${orderCode}` : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="bg-slate-50/70 p-3 sm:p-5">
            <div
              key={activeItem?.id ?? activeItem?.url ?? activeIndex ?? "mockup-preview"}
              className="flex min-h-[240px] items-center justify-center rounded-xl border border-slate-200/80 bg-white p-2 sm:p-3"
            >
              {activeItem?.url ? (
                <img
                  key={activeItem.url}
                  src={activeItem.url}
                  alt={activeItem.filename || `Mockup desain ${activeIndex + 1}`}
                  className="max-h-[75vh] w-auto max-w-full object-contain"
                  onError={handleImageError}
                />
              ) : null}
              <div
                data-mockup-fallback="true"
                className="hidden min-h-[16rem] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-6 text-center text-slate-500"
              >
                <ImageIcon className="size-8 text-slate-300" aria-hidden="true" />
                <p className="text-sm font-medium">Gambar mockup tidak dapat dimuat</p>
                <p className="max-w-full break-all text-xs text-slate-400">{activeItem?.url}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-200/70 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={goPrev}
                disabled={!canNavigate}
                className="border-slate-200 bg-white"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Sebelumnya
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={goNext}
                disabled={!canNavigate}
                className="border-slate-200 bg-white"
              >
                Berikutnya
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>

            {activeItem?.url && (
              <Button
                asChild
                size="sm"
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                <a
                  href={activeItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                >
                  <Download className="size-4" aria-hidden="true" />
                  Buka / Unduh Gambar
                  <ExternalLink className="size-3.5 opacity-80" aria-hidden="true" />
                </a>
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default OrderMockupGallery;
