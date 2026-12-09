import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  AlertTriangle,
  CalendarDays,
  Info,
  Loader2,
  Percent,
  Wallet,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { PAYMENT_METHODS, PAYMENT_TYPES } from "@/constants/paymentOptions";
import {
  useCreateOrderPayment,
  useOrderPaymentSummary,
} from "@/hooks/usePayments";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatDateInput, formatRupiah } from "@/utils/formatters";

const PAYMENT_FIELDS = new Set([
  "payment_type",
  "amount",
  "payment_date",
  "payment_method",
  "notes",
]);

const NOTES_MAX_LENGTH = 2000;

function toNumber(value) {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function getDefaultPaymentType(summary) {
  if (summary?.payment_status === "DP") return "Pelunasan";
  if (summary?.payment_status === "Lunas") return "Lainnya";
  return "DP";
}

function createDefaultValues(summary) {
  return {
    payment_type: getDefaultPaymentType(summary),
    amount: "",
    payment_date: formatDateInput(new Date()),
    payment_method: "Transfer",
    notes: "",
  };
}

function FieldLabel({ htmlFor, children, optional = false }) {
  return (
    <Label htmlFor={htmlFor} className="flex-wrap text-xs font-medium">
      <span>{children}</span>
      {optional ? (
        <span className="text-[11px] font-normal text-slate-400">
          (opsional)
        </span>
      ) : (
        <span className="text-rose-500" aria-hidden="true">
          *
        </span>
      )}
    </Label>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;

  return (
    <p id={id} className="mt-1.5 text-xs leading-relaxed text-rose-600">
      {message}
    </p>
  );
}

function SummaryItem({ label, value, tone = "default", hasSummary, className }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p
        className={cn(
          "font-mono-num mt-1 break-words text-[13px] leading-tight tabular-nums sm:text-sm",
          tone === "outstanding" ? "font-bold" : "font-semibold",
          tone === "default" && "text-slate-900",
          tone === "paid" && "text-emerald-700",
          tone === "outstanding" &&
            (toNumber(value) > 0 ? "text-rose-700" : "text-slate-900"),
        )}
      >
        {hasSummary ? formatRupiah(value) : "—"}
      </p>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div
      className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3.5"
      aria-busy="true"
      aria-label="Memuat ringkasan pembayaran"
    >
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        {["Total", "Terkonfirmasi", "Sisa"].map((item, index) => (
          <div
            key={item}
            className={cn(
              "min-w-0",
              index === 2 &&
                "col-span-2 border-t border-slate-200/70 pt-3 sm:col-span-1 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0",
            )}
          >
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-2 h-4 w-24 max-w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Dialog pencatatan transaksi pembayaran.
 * Dapat dipakai dari OrderDetailPage (membawa `order`) maupun PaymentsPage
 * nanti (cukup `orderId`, atau `summary` dari endpoint payment-summary).
 *
 * Semua nominal ringkasan dibaca dari backend melalui
 * GET /orders/:id/payment-summary. Modal tidak menghitung ulang TotalPaid
 * atau Outstanding.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {object} [props.order] - detail pesanan dari GET /orders/:id
 * @param {string|number} [props.orderId]
 * @param {object} [props.summary] - data GET /orders/:id/payment-summary
 * @param {(result: object) => void} [props.onSuccess]
 */
export function RecordPaymentModal({
  open,
  onOpenChange,
  order,
  orderId,
  summary: summaryProp,
  onSuccess,
}) {
  const resolvedOrderId = order?.id ?? orderId;
  const summaryQuery = useOrderPaymentSummary(resolvedOrderId);
  const createPayment = useCreateOrderPayment();
  const [serverError, setServerError] = useState(null);

  const summary =
    summaryQuery.data?.data ?? summaryProp ?? order?.payment_summary ?? null;
  const hasSummary = Boolean(summary);
  const totalAmount = toNumber(summary?.total_amount);
  const totalPaid = toNumber(summary?.total_paid);
  const outstanding = toNumber(summary?.outstanding);
  const paymentStatus = summary?.payment_status ?? null;
  const isPaid = hasSummary && outstanding <= 0;
  const canFillDp =
    hasSummary &&
    !isPaid &&
    (paymentStatus === "Belum Bayar" || totalPaid <= 0);
  const dpAmount = round2(totalAmount * 0.5);
  const orderCode =
    order?.order_code ?? summary?.order_code ?? `#${resolvedOrderId ?? ""}`;

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: createDefaultValues(summary),
  });

  useEffect(() => {
    if (!open) return;
    reset(createDefaultValues(summary));
    setServerError(null);
    // Default hanya di-reset saat dialog dibuka / pesanan berubah, bukan saat
    // query ringkasan melakukan refetch di background.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, resolvedOrderId, reset]);

  const handleOpenChange = (nextOpen) => {
    if (createPayment.isPending) return;
    if (!nextOpen) setServerError(null);
    onOpenChange?.(nextOpen);
  };

  const fillAmount = (value) => {
    const numeric = round2(value);
    setValue("amount", numeric > 0 ? numeric : "", {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const submitForm = handleSubmit((values) => {
    if (!resolvedOrderId || createPayment.isPending || isPaid) return;

    setServerError(null);
    const trimmedNotes =
      typeof values.notes === "string" ? values.notes.trim() : "";

    createPayment.mutate(
      {
        orderId: resolvedOrderId,
        payload: {
          payment_type: values.payment_type,
          amount: Number(values.amount),
          payment_date: values.payment_date,
          payment_method: values.payment_method,
          ...(trimmedNotes ? { notes: trimmedNotes } : {}),
        },
      },
      {
        onSuccess: (result) => {
          onSuccess?.(result);
          onOpenChange?.(false);
        },
        onError: (error) => {
          const parsed = parseApiError(error);

          Object.entries(parsed.fieldErrors ?? {}).forEach(
            ([field, message]) => {
              if (PAYMENT_FIELDS.has(field) && message) {
                setError(field, { type: "server", message });
              }
            },
          );

          if (
            parsed.code === "PAYMENT_EXCEEDS_OUTSTANDING" ||
            /melebihi sisa tagihan/i.test(parsed.message ?? "")
          ) {
            setError("amount", {
              type: "server",
              message: parsed.message,
            });
          }

          setServerError(parsed);
        },
      },
    );
  });

  const exceedsOutstanding =
    serverError?.code === "PAYMENT_EXCEEDS_OUTSTANDING" ||
    /melebihi sisa tagihan/i.test(serverError?.message ?? "");
  const notesValue = watch("notes") ?? "";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        aria-busy={createPayment.isPending}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl gap-0 overflow-y-auto rounded-xl border-slate-200/80 bg-card p-0 shadow-lg sm:max-w-xl"
      >
        <DialogHeader className="space-y-2 border-b border-slate-200/70 px-5 py-5 pr-12 text-left sm:px-6">
          <DialogTitle className="flex items-start gap-2.5 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 p-1.5 text-neutral-700">
              <Wallet className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 break-words">Catat Pembayaran</span>
          </DialogTitle>
          <DialogDescription className="text-left text-sm leading-relaxed text-slate-500">
            Tambahkan transaksi pembayaran untuk pesanan{" "}
            <span className="font-mono-num font-semibold text-slate-700">
              {orderCode}
            </span>
            . Transaksi baru belum dihitung sampai dikonfirmasi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submitForm} noValidate>
          <div className="space-y-4 px-5 py-5 sm:px-6">
            {summaryQuery.isLoading && !hasSummary ? (
              <SummarySkeleton />
            ) : (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3.5">
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                  <SummaryItem
                    label="Total Pesanan"
                    value={totalAmount}
                    hasSummary={hasSummary}
                  />
                  <SummaryItem
                    label="Sudah Terkonfirmasi"
                    value={totalPaid}
                    tone="paid"
                    hasSummary={hasSummary}
                  />
                  <SummaryItem
                    label="Sisa Tagihan"
                    value={outstanding}
                    tone="outstanding"
                    hasSummary={hasSummary}
                    className="col-span-2 border-t border-slate-200/70 pt-3 sm:col-span-1 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0"
                  />
                </div>
              </div>
            )}

            {summaryQuery.isError && !hasSummary && (
              <Alert variant="destructive">
                <AlertTriangle aria-hidden="true" />
                <AlertTitle>Ringkasan pembayaran gagal dimuat</AlertTitle>
                <AlertDescription className="space-y-2 text-xs text-rose-800">
                  <p>
                    {parseApiError(summaryQuery.error).message} Nominal sisa
                    tagihan belum dapat dipastikan.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                    onClick={() => summaryQuery.refetch()}
                    disabled={summaryQuery.isFetching}
                  >
                    <Loader2
                      className={cn(
                        "size-3.5",
                        summaryQuery.isFetching && "animate-spin",
                      )}
                      aria-hidden="true"
                    />
                    Coba Lagi
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {serverError && (
              <Alert variant="destructive">
                <AlertTriangle aria-hidden="true" />
                <AlertTitle>
                  {exceedsOutstanding
                    ? "Nominal melebihi sisa tagihan"
                    : "Pembayaran gagal disimpan"}
                </AlertTitle>
                <AlertDescription className="text-xs text-rose-800">
                  {serverError.message}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <FieldLabel htmlFor="payment_type">Tipe Pembayaran</FieldLabel>
                <div className="mt-2">
                  <Controller
                    control={control}
                    name="payment_type"
                    rules={{ required: "Tipe pembayaran wajib dipilih." }}
                    render={({ field }) => (
                      <Select
                        value={field.value || undefined}
                        onValueChange={field.onChange}
                        onOpenChange={(nextOpen) => {
                          if (!nextOpen) field.onBlur();
                        }}
                        disabled={createPayment.isPending}
                      >
                        <SelectTrigger
                          id="payment_type"
                          aria-invalid={errors.payment_type ? "true" : undefined}
                          aria-describedby={
                            errors.payment_type
                              ? "payment_type-error"
                              : undefined
                          }
                          className={cn(
                            "h-9",
                            errors.payment_type &&
                              "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                          )}
                        >
                          <SelectValue placeholder="Pilih tipe" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <FieldError
                  id="payment_type-error"
                  message={errors.payment_type?.message}
                />
              </div>

              <div className="min-w-0">
                <FieldLabel htmlFor="payment_method">Metode</FieldLabel>
                <div className="mt-2">
                  <Controller
                    control={control}
                    name="payment_method"
                    rules={{ required: "Metode pembayaran wajib dipilih." }}
                    render={({ field }) => (
                      <Select
                        value={field.value || undefined}
                        onValueChange={field.onChange}
                        onOpenChange={(nextOpen) => {
                          if (!nextOpen) field.onBlur();
                        }}
                        disabled={createPayment.isPending}
                      >
                        <SelectTrigger
                          id="payment_method"
                          aria-invalid={
                            errors.payment_method ? "true" : undefined
                          }
                          aria-describedby={
                            errors.payment_method
                              ? "payment_method-error"
                              : undefined
                          }
                          className={cn(
                            "h-9",
                            errors.payment_method &&
                              "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                          )}
                        >
                          <SelectValue placeholder="Pilih metode" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_METHODS.map((method) => (
                            <SelectItem key={method} value={method}>
                              {method}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <FieldError
                  id="payment_method-error"
                  message={errors.payment_method?.message}
                />
              </div>

              <div className="min-w-0">
                <FieldLabel htmlFor="amount">Nominal Pembayaran</FieldLabel>
                <Input
                  id="amount"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  max={hasSummary ? outstanding : undefined}
                  placeholder="0"
                  className={cn(
                    "font-mono-num mt-2 h-9",
                    errors.amount &&
                      "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                  )}
                  disabled={createPayment.isPending}
                  aria-invalid={errors.amount ? "true" : undefined}
                  aria-describedby={
                    errors.amount ? "amount-error" : "amount-hint"
                  }
                  {...register("amount", {
                    valueAsNumber: true,
                    validate: {
                      required: (value) =>
                        (Number.isFinite(value) && value > 0) ||
                        "Nominal wajib diisi dan harus lebih besar dari 0.",
                      max: (value) =>
                        !hasSummary ||
                        !Number.isFinite(value) ||
                        value <= outstanding ||
                        `Nominal tidak boleh melebihi sisa tagihan (${formatRupiah(outstanding)}).`,
                      decimals: (value) =>
                        !Number.isFinite(value) ||
                        /^\d+(\.\d{1,2})?$/.test(String(value)) ||
                        "Nominal maksimal 2 angka desimal.",
                    },
                  })}
                />
                {errors.amount ? (
                  <FieldError
                    id="amount-error"
                    message={errors.amount?.message}
                  />
                ) : (
                  <p
                    id="amount-hint"
                    className="mt-1.5 text-[11px] leading-relaxed text-slate-500"
                  >
                    Maksimal{" "}
                    <span className="font-mono-num font-medium text-slate-700">
                      {hasSummary ? formatRupiah(outstanding) : "—"}
                    </span>{" "}
                    sesuai sisa tagihan dari server.
                  </p>
                )}

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {canFillDp && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 border-neutral-300 bg-white px-2.5 text-[11px] text-neutral-800 hover:bg-neutral-100"
                      onClick={() =>
                        fillAmount(Math.min(dpAmount, outstanding))
                      }
                      disabled={createPayment.isPending}
                    >
                      <Percent className="size-3" aria-hidden="true" />
                      Isi 50% DP
                    </Button>
                  )}
                  {!isPaid && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 border-slate-200 bg-white px-2.5 text-[11px] text-slate-700 hover:bg-slate-50"
                      onClick={() => fillAmount(outstanding)}
                      disabled={createPayment.isPending || !hasSummary}
                    >
                      Isi Lunas
                    </Button>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <FieldLabel htmlFor="payment_date">Tanggal Pembayaran</FieldLabel>
                <div className="relative mt-2">
                  <CalendarDays
                    className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    id="payment_date"
                    type="date"
                    className={cn(
                      "font-mono-num h-9 pl-8",
                      errors.payment_date &&
                        "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                    )}
                    disabled={createPayment.isPending}
                    aria-invalid={errors.payment_date ? "true" : undefined}
                    aria-describedby={
                      errors.payment_date
                        ? "payment_date-error"
                        : undefined
                    }
                    {...register("payment_date", {
                      required: "Tanggal pembayaran wajib diisi.",
                    })}
                  />
                </div>
                <FieldError
                  id="payment_date-error"
                  message={errors.payment_date?.message}
                />
              </div>

              <div className="min-w-0 sm:col-span-2">
                <FieldLabel htmlFor="notes" optional>
                  Catatan
                </FieldLabel>
                <Textarea
                  id="notes"
                  rows={3}
                  maxLength={NOTES_MAX_LENGTH}
                  placeholder="Mis. nama pengirim, nomor referensi transfer, atau keterangan lain."
                  className="mt-2 min-h-20"
                  disabled={createPayment.isPending}
                  {...register("notes", {
                    maxLength: {
                      value: NOTES_MAX_LENGTH,
                      message: `Catatan maksimal ${NOTES_MAX_LENGTH} karakter.`,
                    },
                  })}
                />
                <div className="mt-1 flex items-start justify-between gap-3">
                  <FieldError id="notes-error" message={errors.notes?.message} />
                  <p className="ml-auto shrink-0 text-[11px] text-slate-400">
                    {String(notesValue).length}/{NOTES_MAX_LENGTH}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-slate-600">
              <Info
                className="mt-0.5 size-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <p>
                Pembayaran baru akan tercatat dengan status{" "}
                <span className="font-semibold text-amber-700">Pending</span>{" "}
                dan baru masuk ke perhitungan setelah dikonfirmasi.
              </p>
            </div>
          </div>

          <DialogFooter className="flex flex-col-reverse gap-2.5 border-t border-slate-200/70 bg-slate-50/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
              onClick={() => handleOpenChange(false)}
              disabled={createPayment.isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={createPayment.isPending || isPaid || !resolvedOrderId}
              title={isPaid ? "Pesanan sudah lunas" : undefined}
            >
              {createPayment.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Wallet className="size-4" aria-hidden="true" />
              )}
              Simpan Pembayaran
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RecordPaymentModal;
