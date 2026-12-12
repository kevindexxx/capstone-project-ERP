import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Eraser,
  FileText,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useExtractOrderAi } from "@/hooks/useAiExtraction";
import {
  AI_RAW_TEXT_MAX_LENGTH,
  AI_RAW_TEXT_MIN_LENGTH,
} from "@/services/ai.service";
import { mapAiDraftToOrderForm } from "@/utils/aiDraftMapper";
import { cn } from "@/utils/cn";

const SAMPLE_WHATSAPP_CHAT = `Halo Kak Sevenluck, saya mau order 🙏
Berikut detail pesanan saya:

- Nama pemesan:
- No. WhatsApp:
- Kategori pemesan (Pribadi / Perusahaan / Sekolah / Komunitas / EO / Lainnya):
- Jenis produk (contoh: kaos sablon / polo bordir / jersey):
- Sumber bahan (dari Sevenluck / bawa bahan sendiri):
- Jumlah pesanan (pcs):
- Rincian ukuran (contoh: S=5, M=10, L=9). Jika tidak ada, isi "-":
- Harga satuan (jika sudah deal, contoh: 85000). Jika belum, isi "-":
- Warna / detail sablon / catatan desain:
- Deadline pesanan (tulis tanggal jelas, contoh: 30 November 2026):
- Catatan tambahan (opsional):

Terima kasih Kak.`;

const ROOT_FIELD_LABELS = {
  customer_name: "Nama Pelanggan",
  customer_contact: "Nomor Kontak",
  customer_segment: "Segmen Pelanggan",
  order_channel: "Kanal Pemesanan",
  order_date: "Tanggal Pesanan",
  deadline_date: "Deadline",
  delivery_method: "Metode Penyerahan",
  notes: "Catatan Umum",
  items: "Daftar Item Produk",
};

const ITEM_FIELD_LABELS = {
  product_type: "Jenis Produk",
  material_source: "Sumber Bahan",
  quantity: "Jumlah",
  unit_price: "Harga Satuan",
  color: "Warna",
  size_breakdown: "Rincian Ukuran",
  item_notes: "Catatan Desain",
};

const numberFormatter = new Intl.NumberFormat("id-ID");

/**
 * Mengubah path field (mis. "order_channel", "items.0.unit_price") menjadi
 * label bahasa Indonesia yang mudah dibaca oleh PIC.
 *
 * @param {string} fieldPath
 * @returns {string}
 */
export function formatAiFieldLabel(fieldPath) {
  if (typeof fieldPath !== "string" || !fieldPath.trim()) return "";

  const normalized = fieldPath.trim().replace(/\[(\d+)\]/g, ".$1");

  if (ROOT_FIELD_LABELS[normalized]) {
    return ROOT_FIELD_LABELS[normalized];
  }

  const itemMatch = normalized.match(/^items\.(\d+)\.(.+)$/);
  if (itemMatch) {
    const itemNumber = Number(itemMatch[1]) + 1;
    const subField = itemMatch[2];
    const subLabel =
      ITEM_FIELD_LABELS[subField] ||
      subField
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
    return `Item ${itemNumber}: ${subLabel}`;
  }

  if (ITEM_FIELD_LABELS[normalized]) {
    return ITEM_FIELD_LABELS[normalized];
  }

  return normalized
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function buildDisplayMissingFields(fields = []) {
  if (!Array.isArray(fields) || fields.length === 0) return [];

  const hasSpecificItemField = fields.some((field) =>
    /^items\.\d+\./.test(String(field)),
  );
  const seenLabels = new Set();
  const entries = [];

  fields.forEach((field) => {
    const key = String(field ?? "").trim();
    if (!key) return;
    if (key === "items" && hasSpecificItemField) return;

    const label = formatAiFieldLabel(key);
    if (!label || seenLabels.has(label)) return;

    seenLabels.add(label);
    entries.push({ key, label });
  });

  return entries;
}

function buildRawSummary(formValues, missingCount) {
  const parts = [];
  if (formValues?.customer_name) {
    parts.push(formValues.customer_name);
  }

  const items = Array.isArray(formValues?.items) ? formValues.items : [];
  const filledItems = items.filter((item) => item?.product_type);
  const totalQty = items.reduce((sum, item) => {
    const numeric = Number(item?.quantity);
    return Number.isFinite(numeric) && numeric > 0 ? sum + numeric : sum;
  }, 0);

  if (filledItems.length > 0) {
    parts.push(
      totalQty > 0
        ? `${filledItems.length} item (${numberFormatter.format(totalQty)} pcs)`
        : `${filledItems.length} item`,
    );
  }

  if (missingCount > 0) {
    parts.push(`${missingCount} kolom perlu dilengkapi`);
  }

  return parts.length > 0
    ? parts.join(" · ")
    : "Draft pesanan dari teks WhatsApp siap diperiksa";
}

/**
 * Panel collapsible alat bantu ekstraksi teks percakapan WhatsApp (FR-06).
 * Bersifat opsional dan non-blocking: kegagalan layanan AI (503/timeout/error)
 * tidak menghambat pengisian formulir pesanan secara manual.
 *
 * @param {object} props
 * @param {(payload: { formValues: object, aiLogId: number|null, missingFields: string[], rawSummary: string }) => void} [props.onApplyDraft]
 * @param {() => void} [props.onResetDraft]
 * @param {boolean} [props.hasAppliedDraft=false]
 * @param {number} [props.appliedMissingCount]
 * @param {boolean} [props.defaultOpen=false]
 * @param {string} [props.className]
 */
export function WhatsAppExtractPanel({
  onApplyDraft,
  onResetDraft,
  hasAppliedDraft = false,
  appliedMissingCount,
  defaultOpen = false,
  className,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [rawText, setRawText] = useState("");
  const [inputError, setInputError] = useState("");
  const [lastResult, setLastResult] = useState(null);
  const prevHasAppliedDraft = useRef(hasAppliedDraft);

  const extractMutation = useExtractOrderAi();

  useEffect(() => {
    if (prevHasAppliedDraft.current && !hasAppliedDraft) {
      setLastResult(null);
    }
    prevHasAppliedDraft.current = hasAppliedDraft;
  }, [hasAppliedDraft]);

  const trimmedLength = rawText.trim().length;
  const charCount = rawText.length;
  const isPending = extractMutation.isPending;

  const displayMissingEntries = buildDisplayMissingFields(
    lastResult?.missingFields ?? [],
  );
  const effectiveMissingCount =
    typeof appliedMissingCount === "number"
      ? appliedMissingCount
      : displayMissingEntries.length;

  const showAppliedBanner = hasAppliedDraft || Boolean(lastResult);
  const showValidationError =
    extractMutation.isError && extractMutation.isValidationError;
  const showFallbackAlert =
    extractMutation.isError && !extractMutation.isValidationError;

  const fallbackMessage = extractMutation.isServiceUnavailable
    ? "Layanan ekstraksi AI sedang tidak tersedia saat ini. Anda tetap dapat mengisi formulir pesanan secara manual di bawah ini."
    : extractMutation.errorDetails?.message ||
      "Layanan ekstraksi AI sedang tidak tersedia saat ini. Anda tetap dapat mengisi formulir pesanan secara manual di bawah ini.";

  const runExtraction = async () => {
    const trimmed = rawText.trim();

    if (trimmed.length < AI_RAW_TEXT_MIN_LENGTH) {
      setInputError(
        `Teks percakapan minimal ${AI_RAW_TEXT_MIN_LENGTH} karakter agar AI dapat mengekstrak informasi pesanan.`,
      );
      return;
    }

    if (trimmed.length > AI_RAW_TEXT_MAX_LENGTH) {
      setInputError(
        `Teks percakapan maksimal ${numberFormatter.format(AI_RAW_TEXT_MAX_LENGTH)} karakter.`,
      );
      return;
    }

    setInputError("");

    try {
      const response = await extractMutation.mutateAsync(trimmed);
      const data = response?.data ?? {};
      const extractedDraft = data.extracted_draft ?? {};
      const aiLogId = data.ai_log_id ?? null;

      const { formValues, highlightedFields } = mapAiDraftToOrderForm(
        extractedDraft,
        extractedDraft?.missing_fields,
      );

      const rawSummary = buildRawSummary(formValues, highlightedFields.length);

      setLastResult({
        aiLogId,
        missingFields: highlightedFields,
        rawSummary,
        needsReview: Boolean(data.needs_review || highlightedFields.length > 0),
      });

      onApplyDraft?.({
        formValues,
        aiLogId,
        missingFields: highlightedFields,
        rawSummary,
      });
    } catch {
      // Error sudah diklasifikasikan oleh useExtractOrderAi untuk state fallback UI.
    }
  };

  const handleUseSample = () => {
    if (isPending) return;
    setRawText(SAMPLE_WHATSAPP_CHAT);
    setInputError("");
    if (extractMutation.isError) extractMutation.reset();
  };

  const handleClearText = () => {
    if (isPending) return;
    setRawText("");
    setInputError("");
    extractMutation.reset();
  };

  const handleResetDraft = () => {
    if (isPending) return;
    setLastResult(null);
    setInputError("");
    extractMutation.reset();
    onResetDraft?.();
  };

  const handleCloseForManual = () => {
    if (isPending) return;
    setIsOpen(false);
  };

  return (
    <Card
      className={cn(
        "gap-0 overflow-hidden rounded-xl border-slate-200/80 bg-white py-0 shadow-xs",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="whatsapp-extract-panel-body"
        className="flex w-full min-w-0 items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-300 sm:px-5 sm:py-4"
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 text-neutral-700 shadow-xs">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-slate-900">
                Ekstraksi Pesanan dari WhatsApp
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-100/80 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-neutral-800">
                <Sparkles className="size-2.5" aria-hidden="true" />
                Asisten AI (Opsional)
              </span>
              {showAppliedBanner && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                    effectiveMissingCount > 0
                      ? "border-amber-200 bg-amber-50 text-amber-800"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700",
                  )}
                >
                  {effectiveMissingCount > 0
                    ? `Draft diterapkan · ${effectiveMissingCount} perlu dicek`
                    : "Draft AI diterapkan"}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Tempel teks chat pelanggan untuk mengisi draf formulir otomatis.
              Anda tetap dapat langsung mengisi formulir manual di bawah.
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 shadow-2xs">
          <span className="hidden sm:inline">{isOpen ? "Tutup" : "Buka"}</span>
          <ChevronDown
            className={cn(
              "size-4 text-slate-400 transition-transform duration-200",
              isOpen && "rotate-180",
            )}
            aria-hidden="true"
          />
        </span>
      </button>

      {isOpen && (
        <div
          id="whatsapp-extract-panel-body"
          className="space-y-4 border-t border-slate-200/80 px-4 py-4 sm:px-5 sm:py-5"
        >
          <div className="space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Label
                htmlFor="whatsapp-raw-text"
                className="text-xs font-medium text-slate-700"
              >
                Teks Percakapan WhatsApp Pelanggan
              </Label>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleUseSample}
                  disabled={isPending}
                  className="h-7 border-slate-200 bg-white px-2.5 text-[11px] text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  <FileText className="size-3" aria-hidden="true" />
                  Isi Contoh Chat
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClearText}
                  disabled={isPending || !rawText}
                  className="h-7 px-2.5 text-[11px] text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  <Eraser className="size-3" aria-hidden="true" />
                  Bersihkan
                </Button>
              </div>
            </div>

            <Textarea
              id="whatsapp-raw-text"
              value={rawText}
              onChange={(event) => {
                setRawText(event.target.value);
                if (inputError) setInputError("");
                if (extractMutation.isError) extractMutation.reset();
              }}
              maxLength={AI_RAW_TEXT_MAX_LENGTH}
              rows={5}
              disabled={isPending}
              placeholder={
                "Contoh: Halo kak, saya Rina (0813xxxx) mau pesan kaos sablon 24 pcs warna putih (M 8, L 10, XL 6), bahan dari Sevenluck, deadline 15 Desember, kirim ekspedisi..."
              }
              aria-invalid={
                inputError || showValidationError ? "true" : undefined
              }
              aria-describedby="whatsapp-raw-text-helper"
              className={cn(
                "min-h-[120px] resize-y bg-white text-sm leading-relaxed",
                (inputError || showValidationError) &&
                  "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
              )}
            />

            <div
              id="whatsapp-raw-text-helper"
              className="flex flex-col gap-1 text-[11px] sm:flex-row sm:items-center sm:justify-between"
            >
              <span
                className={cn(
                  "min-w-0 leading-relaxed",
                  inputError || showValidationError
                    ? "text-rose-600"
                    : "text-slate-500",
                )}
              >
                {inputError ||
                  (showValidationError
                    ? extractMutation.errorDetails?.fieldErrors?.raw_text ||
                      extractMutation.errorDetails?.message
                    : "Hasil ekstraksi hanya mengisi draf dan tidak langsung menyimpan pesanan.")}
              </span>

              <span
                className={cn(
                  "font-mono-num shrink-0 text-[11px]",
                  trimmedLength > 0 && trimmedLength < AI_RAW_TEXT_MIN_LENGTH
                    ? "font-medium text-amber-600"
                    : "text-slate-400",
                )}
              >
                {numberFormatter.format(charCount)} /{" "}
                {numberFormatter.format(AI_RAW_TEXT_MAX_LENGTH)} karakter
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              onClick={runExtraction}
              disabled={isPending || trimmedLength === 0}
              className="h-9 w-full bg-neutral-950 text-white shadow-xs hover:bg-neutral-800 sm:w-auto"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Menganalisis percakapan...
                </>
              ) : (
                <>
                  <Sparkles className="size-4" aria-hidden="true" />
                  Ekstrak ke Formulir
                </>
              )}
            </Button>

            {showAppliedBanner && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetDraft}
                disabled={isPending}
                className="h-9 w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset Draft AI
              </Button>
            )}
          </div>

          {showFallbackAlert && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-900 sm:p-4"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-white text-amber-600">
                  <AlertTriangle className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div>
                    <p className="text-xs font-semibold text-amber-900 sm:text-[13px]">
                      Layanan Ekstraksi AI Tidak Tersedia
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-800">
                      {fallbackMessage}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={runExtraction}
                      disabled={isPending || trimmedLength === 0}
                      className="h-8 w-full border-amber-300 bg-white text-xs text-amber-900 hover:bg-amber-100/70 sm:w-auto"
                    >
                      <RefreshCw className="size-3.5" aria-hidden="true" />
                      Coba Lagi
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={handleCloseForManual}
                      disabled={isPending}
                      aria-label="Tutup panel AI dan lanjut isi formulir manual"
                      className="h-8 w-full text-xs font-medium text-amber-900 hover:bg-amber-100/80 sm:w-auto"
                    >
                      Lanjut Isi Manual
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showAppliedBanner && !showFallbackAlert && (
            <div
              role="status"
              className="space-y-3 rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 sm:p-4"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-emerald-900 sm:text-[13px]">
                    Draft berhasil diisikan ke formulir. Periksa kembali seluruh
                    data sebelum menyimpan.
                  </p>
                  {lastResult?.rawSummary && (
                    <p className="mt-1 break-words text-[11px] leading-relaxed text-emerald-800/90">
                      Ringkasan: {lastResult.rawSummary}
                    </p>
                  )}
                </div>
              </div>

              {effectiveMissingCount > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50/90 p-3 text-amber-900">
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      className="mt-0.5 size-3.5 shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold leading-snug text-amber-900">
                        {effectiveMissingCount} kolom masih kosong atau perlu
                        dilengkapi manual:
                      </p>
                      {displayMissingEntries.length > 0 ? (
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {displayMissingEntries.map((entry) => (
                            <li
                              key={entry.key}
                              className="inline-flex max-w-full items-center rounded-full border border-amber-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-amber-800"
                            >
                              <span className="truncate">{entry.label}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-[11px] leading-relaxed text-amber-800">
                          Periksa kolom yang ditandai pada formulir di bawah
                          sebelum menyimpan pesanan.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export default WhatsAppExtractPanel;
