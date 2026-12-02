import {
  AlertTriangle,
  CalendarDays,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Package,
  Plus,
  Ruler,
  Save,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import {
  CUSTOMER_SEGMENTS,
  DELIVERY_METHODS,
  MATERIAL_SOURCES,
  ORDER_CHANNELS,
  PRODUCT_TYPES,
  SIZE_OPTIONS,
} from "@/constants/orderOptions";
import { cn } from "@/utils/cn";
import { formatDateInput, formatRupiah } from "@/utils/formatters";

const EMPTY_SELECT_VALUE = "__empty__";
const CONTACT_PATTERN = /^[0-9+\-\s]{8,20}$/;

const ROOT_FIELDS = new Set([
  "customer_name",
  "customer_contact",
  "customer_segment",
  "order_channel",
  "order_date",
  "deadline_date",
  "delivery_method",
  "notes",
]);

function createEmptyItem() {
  return {
    product_type: "",
    material_source: "Bahan Sevenluck",
    quantity: 1,
    unit_price: "",
    color: "",
    size_breakdown: {},
    item_notes: "",
  };
}

function normalizeSizeBreakdown(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  return Object.entries(value).reduce((result, [size, quantity]) => {
    if (!size) return result;
    result[size] = quantity === null || quantity === undefined ? "" : quantity;
    return result;
  }, {});
}

function normalizeItems(items) {
  const source =
    Array.isArray(items) && items.length ? items : [createEmptyItem()];

  return source.map((item) => ({
    product_type: item?.product_type ?? "",
    material_source: item?.material_source ?? "Bahan Sevenluck",
    quantity: item?.quantity ?? 1,
    unit_price: item?.unit_price ?? "",
    color: item?.color ?? "",
    size_breakdown: normalizeSizeBreakdown(item?.size_breakdown),
    item_notes: item?.item_notes ?? "",
  }));
}

function toDateInput(value) {
  if (!value) return "";

  if (typeof value === "string") {
    // Nilai DATE dari API biasanya sudah "YYYY-MM-DD". Jika berupa ISO
    // lengkap (hasil serialisasi Date), pakai tanggal lokal agar tidak
    // bergeser satu hari karena konversi zona waktu.
    const dateOnly = value.match(/^(\d{4}-\d{2}-\d{2})$/);
    if (dateOnly) return dateOnly[1];

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";

    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  return formatDateInput(value);
}

function normalizeDefaultValues(values) {
  const source = values ?? {};

  return {
    customer_name: source.customer_name ?? "",
    customer_contact: source.customer_contact ?? "",
    customer_segment: source.customer_segment ?? "",
    order_channel: source.order_channel ?? "",
    order_date: toDateInput(source.order_date) || formatDateInput(new Date()),
    deadline_date: toDateInput(source.deadline_date),
    delivery_method: source.delivery_method ?? "",
    notes: source.notes ?? "",
    items: normalizeItems(source.items),
  };
}

function parseSizeValue(value) {
  if (value === "" || value === null || value === undefined) return null;

  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function toSizeBreakdown(value) {
  const entries = Object.entries(value ?? {}).reduce(
    (result, [size, quantity]) => {
      const key = String(size).trim();
      const numeric = parseSizeValue(quantity);

      if (key && numeric !== null && numeric >= 0) {
        result[key] = numeric;
      }

      return result;
    },
    {},
  );

  return Object.keys(entries).length ? entries : null;
}

function buildPayload(values) {
  return {
    customer_name: values.customer_name.trim(),
    customer_contact: values.customer_contact.trim(),
    customer_segment: values.customer_segment || null,
    order_channel: values.order_channel,
    order_date: values.order_date,
    deadline_date: values.deadline_date,
    delivery_method: values.delivery_method,
    notes: values.notes?.trim() ? values.notes.trim() : null,
    items: (values.items ?? []).map((item) => ({
      product_type: item.product_type.trim(),
      material_source: item.material_source,
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      color: item.color?.trim() ? item.color.trim() : null,
      size_breakdown: toSizeBreakdown(item.size_breakdown),
      item_notes: item.item_notes?.trim() ? item.item_notes.trim() : null,
    })),
  };
}

function resolveServerField(field) {
  if (!field) return null;
  if (field === "size_breakdown") return "items.0.size_breakdown";
  if (field === "items") return null;
  if (ROOT_FIELDS.has(field) || field.startsWith("items.")) return field;
  return null;
}

function FieldLabel({
  htmlFor,
  children,
  required = false,
  optional = false,
  className,
}) {
  return (
    <Label htmlFor={htmlFor} className={cn("flex-wrap", className)}>
      <span>{children}</span>
      {required && (
        <span className="text-rose-500" aria-hidden="true">
          *
        </span>
      )}
      {optional && (
        <span className="text-[11px] font-normal text-slate-400">
          (opsional)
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

function SelectField({
  id,
  control,
  name,
  options,
  placeholder,
  allowEmpty = false,
  emptyLabel = "Tidak ditentukan",
  rules,
  error,
  disabled,
}) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field }) => {
        const hasValue =
          field.value !== undefined &&
          field.value !== null &&
          field.value !== "";

        return (
          <Select
            value={
              hasValue
                ? String(field.value)
                : allowEmpty
                  ? EMPTY_SELECT_VALUE
                  : undefined
            }
            onValueChange={(next) =>
              field.onChange(next === EMPTY_SELECT_VALUE ? "" : next)
            }
            onOpenChange={(open) => {
              if (!open) field.onBlur();
            }}
            disabled={disabled}
          >
            <SelectTrigger
              id={id}
              aria-invalid={error ? "true" : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              className={cn(
                "h-9",
                error &&
                  "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
              )}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {allowEmpty && (
                <SelectItem value={EMPTY_SELECT_VALUE}>{emptyLabel}</SelectItem>
              )}
              {options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      }}
    />
  );
}

function SectionHeader({ step, icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 px-4 py-4 sm:px-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono-num text-[11px] font-semibold text-slate-400">
              {String(step).padStart(2, "0")}
            </span>
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              {title}
            </h2>
          </div>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              {description}
            </p>
          )}
        </div>
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function OrderItemCard({
  index,
  control,
  register,
  errors,
  setValue,
  unregister,
  clearErrors,
  onRemove,
  canRemove,
  disabled,
}) {
  const sizeBreakdown = useWatch({
    control,
    name: `items.${index}.size_breakdown`,
  });
  const quantity = useWatch({ control, name: `items.${index}.quantity` });
  const unitPrice = useWatch({ control, name: `items.${index}.unit_price` });
  const productType = useWatch({
    control,
    name: `items.${index}.product_type`,
  });

  const [sizeOpen, setSizeOpen] = useState(
    () => Object.keys(sizeBreakdown ?? {}).length > 0,
  );
  const [extraSizes, setExtraSizes] = useState([]);
  const [newSize, setNewSize] = useState("");

  const itemErrors = errors?.items?.[index] ?? {};
  const sizeError =
    itemErrors.size_breakdown?.message ||
    Object.values(itemErrors.size_breakdown ?? {}).find(
      (entry) => entry?.message,
    )?.message;
  const breakdown =
    sizeBreakdown && typeof sizeBreakdown === "object" ? sizeBreakdown : {};
  const customKeys = Object.keys(breakdown).filter(
    (key) => !SIZE_OPTIONS.includes(key),
  );
  const allExtraSizes = Array.from(new Set([...extraSizes, ...customKeys]));

  const sizeTotal = Object.values(breakdown).reduce((total, value) => {
    const numeric = parseSizeValue(value);
    return numeric === null ? total : total + numeric;
  }, 0);
  const hasSizeValue = Object.values(breakdown).some(
    (value) => parseSizeValue(value) !== null,
  );
  const quantityNumber = Number(quantity);
  const hasMismatch =
    hasSizeValue &&
    Number.isFinite(quantityNumber) &&
    sizeTotal !== quantityNumber;

  // Error mismatch dipasang manual saat submit. Setelah pengguna memperbaiki
  // rincian ukuran, error lama harus hilang agar submit berikutnya tidak
  // tertahan oleh state error yang sudah tidak relevan.
  const hadSizeMismatch = useRef(false);
  useEffect(() => {
    if (hasMismatch) {
      hadSizeMismatch.current = true;
      return;
    }

    if (hadSizeMismatch.current) {
      hadSizeMismatch.current = false;
      clearErrors(`items.${index}.size_breakdown`);
    }
  }, [clearErrors, hasMismatch, index]);

  const lineQuantity = Number(quantity) || 0;
  const linePrice = Number(unitPrice) || 0;
  const lineSubtotal = lineQuantity * linePrice;

  const handleAddSize = () => {
    const label = newSize.trim().toUpperCase();
    if (!label) return;

    const existing = new Set(
      [...SIZE_OPTIONS, ...Object.keys(breakdown)].map((size) =>
        size.toUpperCase(),
      ),
    );

    if (existing.has(label)) {
      setNewSize("");
      return;
    }

    setValue(`items.${index}.size_breakdown.${label}`, "", {
      shouldDirty: true,
    });
    setExtraSizes((previous) =>
      previous.includes(label) ? previous : [...previous, label],
    );
    setNewSize("");
  };

  const handleRemoveSize = (label) => {
    const nextBreakdown = { ...breakdown };
    delete nextBreakdown[label];

    unregister(`items.${index}.size_breakdown.${label}`);
    setValue(`items.${index}.size_breakdown`, nextBreakdown, {
      shouldDirty: true,
    });
    setExtraSizes((previous) => previous.filter((size) => size !== label));
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-slate-200/80 bg-white">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 bg-slate-50/50 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="font-mono-num flex size-6 shrink-0 items-center justify-center rounded-md border border-indigo-100 bg-indigo-50 text-[11px] font-semibold text-indigo-700">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800">
              Item {index + 1}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              {productType?.trim() || "Jenis produk belum diisi"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono-num hidden text-[11px] font-medium text-slate-600 sm:inline">
            {formatRupiah(lineSubtotal)}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRemove}
            disabled={!canRemove || disabled}
            className="size-8 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:hover:bg-transparent disabled:hover:text-slate-400"
            aria-label={`Hapus item ${index + 1}`}
            title={
              canRemove ? "Hapus item" : "Pesanan harus memiliki minimal 1 item"
            }
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 px-4 py-4 sm:grid-cols-2">
        <div className="min-w-0 sm:col-span-2">
          <FieldLabel
            htmlFor={`item-${index}-product-type`}
            required
          >
            Jenis Produk
          </FieldLabel>
          <Input
            id={`item-${index}-product-type`}
            list={`item-${index}-product-types`}
            className={cn(
              "mt-2 h-9",
              itemErrors.product_type &&
                "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
            )}
            placeholder="Mis. Kaos Sablon"
            disabled={disabled}
            aria-invalid={itemErrors.product_type ? "true" : undefined}
            aria-describedby={
              itemErrors.product_type ? `item-${index}-product-type-error` : undefined
            }
            {...register(`items.${index}.product_type`, {
              validate: {
                required: (value) =>
                  Boolean(value?.trim()) || "Jenis produk wajib diisi.",
                minLength: (value) =>
                  value?.trim().length >= 2 ||
                  "Jenis produk minimal 2 karakter.",
                maxLength: (value) =>
                  value?.trim().length <= 80 ||
                  "Jenis produk maksimal 80 karakter.",
              },
            })}
          />
          <datalist id={`item-${index}-product-types`}>
            {PRODUCT_TYPES.map((product) => (
              <option key={product} value={product} />
            ))}
          </datalist>
          <FieldError
            id={`item-${index}-product-type-error`}
            message={itemErrors.product_type?.message}
          />
        </div>

        <div className="min-w-0">
          <FieldLabel
            htmlFor={`item-${index}-material-source`}
            required
          >
            Sumber Bahan
          </FieldLabel>
          <div className="mt-2">
            <SelectField
              id={`item-${index}-material-source`}
              control={control}
              name={`items.${index}.material_source`}
              options={MATERIAL_SOURCES}
              placeholder="Pilih sumber bahan"
              rules={{ required: "Sumber bahan wajib diisi." }}
              error={itemErrors.material_source?.message}
              disabled={disabled}
            />
          </div>
          <FieldError
            id={`item-${index}-material-source-error`}
            message={itemErrors.material_source?.message}
          />
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-3">
          <div className="min-w-0">
            <FieldLabel htmlFor={`item-${index}-quantity`} required>
              Jumlah
            </FieldLabel>
            <Input
              id={`item-${index}-quantity`}
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              className={cn(
                "font-mono-num mt-2 h-9",
                itemErrors.quantity &&
                  "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
              )}
              placeholder="1"
              disabled={disabled}
              aria-invalid={itemErrors.quantity ? "true" : undefined}
              aria-describedby={
                itemErrors.quantity ? `item-${index}-quantity-error` : undefined
              }
              {...register(`items.${index}.quantity`, {
                valueAsNumber: true,
                validate: {
                  required: (value) =>
                    Number.isFinite(value) || "Jumlah wajib diisi.",
                  integer: (value) =>
                    Number.isInteger(value) || "Jumlah harus bilangan bulat.",
                  min: (value) => value >= 1 || "Jumlah minimal 1.",
                },
              })}
            />
            <FieldError
              id={`item-${index}-quantity-error`}
              message={itemErrors.quantity?.message}
            />
          </div>

          <div className="min-w-0">
            <FieldLabel htmlFor={`item-${index}-unit-price`} required>
              Harga Satuan
            </FieldLabel>
            <Input
              id={`item-${index}-unit-price`}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              className={cn(
                "font-mono-num mt-2 h-9",
                itemErrors.unit_price &&
                  "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
              )}
              placeholder="0"
              disabled={disabled}
              aria-invalid={itemErrors.unit_price ? "true" : undefined}
              aria-describedby={
                itemErrors.unit_price
                  ? `item-${index}-unit-price-error`
                  : undefined
              }
              {...register(`items.${index}.unit_price`, {
                valueAsNumber: true,
                validate: {
                  required: (value) =>
                    Number.isFinite(value) || "Harga satuan wajib diisi.",
                  min: (value) =>
                    value >= 0 || "Harga satuan tidak boleh negatif.",
                },
              })}
            />
            <FieldError
              id={`item-${index}-unit-price-error`}
              message={itemErrors.unit_price?.message}
            />
          </div>
        </div>

        <div className="min-w-0">
          <FieldLabel htmlFor={`item-${index}-color`} optional>
            Warna
          </FieldLabel>
          <Input
            id={`item-${index}-color`}
            className={cn(
              "mt-2 h-9",
              itemErrors.color &&
                "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
            )}
            placeholder="Mis. Hitam"
            disabled={disabled}
            aria-invalid={itemErrors.color ? "true" : undefined}
            {...register(`items.${index}.color`, {
              maxLength: {
                value: 50,
                message: "Warna maksimal 50 karakter.",
              },
            })}
          />
          <FieldError
            id={`item-${index}-color-error`}
            message={itemErrors.color?.message}
          />
        </div>

        <div className="flex min-w-0 items-end">
          <div className="w-full rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2">
            <p className="text-[11px] text-slate-500">Subtotal item</p>
            <p className="font-mono-num mt-0.5 text-sm font-semibold text-slate-900">
              {formatRupiah(lineSubtotal)}
            </p>
          </div>
        </div>

        <div className="min-w-0 sm:col-span-2">
          <FieldLabel htmlFor={`item-${index}-notes`} optional>
            Catatan Sablon / Desain
          </FieldLabel>
          <Textarea
            id={`item-${index}-notes`}
            className="mt-2 min-h-20"
            placeholder="Detail desain, posisi sablon, atau permintaan khusus item ini."
            disabled={disabled}
            {...register(`items.${index}.item_notes`, {
              maxLength: {
                value: 2000,
                message: "Catatan item maksimal 2000 karakter.",
              },
            })}
          />
          <FieldError
            id={`item-${index}-notes-error`}
            message={itemErrors.item_notes?.message}
          />
        </div>

        <div className="min-w-0 sm:col-span-2">
          <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-slate-50/40">
            <button
              type="button"
              onClick={() => setSizeOpen((open) => !open)}
              className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50"
              aria-expanded={sizeOpen}
              aria-controls={`item-${index}-size-panel`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Ruler
                  className="size-3.5 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-slate-700">
                  Rincian Ukuran
                </span>
                <span className="text-[11px] text-slate-400">(opsional)</span>
                {hasSizeValue && (
                  <span
                    className={cn(
                      "font-mono-num rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                      hasMismatch
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700",
                    )}
                  >
                    {sizeTotal}/{quantityNumber || 0}
                  </span>
                )}
              </span>
              {sizeOpen ? (
                <ChevronUp
                  className="size-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  className="size-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              )}
            </button>

            {sizeOpen && (
              <div
                id={`item-${index}-size-panel`}
                className="space-y-3 border-t border-slate-200/70 px-3.5 py-3.5"
              >
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {SIZE_OPTIONS.map((size) => (
                    <div key={size} className="min-w-0">
                      <Label
                        htmlFor={`item-${index}-size-${size}`}
                        className="mb-1.5 text-[11px] text-slate-500"
                      >
                        {size}
                      </Label>
                      <Input
                        id={`item-${index}-size-${size}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        placeholder="0"
                        disabled={disabled}
                        className="font-mono-num h-8 text-center"
                        {...register(`items.${index}.size_breakdown.${size}`)}
                      />
                    </div>
                  ))}

                  {allExtraSizes.map((size) => (
                    <div key={size} className="min-w-0">
                      <div className="mb-1.5 flex items-center justify-between gap-1">
                        <Label
                          htmlFor={`item-${index}-size-${size}`}
                          className="text-[11px] text-slate-500"
                        >
                          {size}
                        </Label>
                        <button
                          type="button"
                          onClick={() => handleRemoveSize(size)}
                          disabled={disabled}
                          className="flex size-4 items-center justify-center rounded text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                          aria-label={`Hapus ukuran ${size}`}
                        >
                          <X className="size-3" aria-hidden="true" />
                        </button>
                      </div>
                      <Input
                        id={`item-${index}-size-${size}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        placeholder="0"
                        disabled={disabled}
                        className="font-mono-num h-8 text-center"
                        {...register(`items.${index}.size_breakdown.${size}`)}
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    value={newSize}
                    onChange={(event) => setNewSize(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleAddSize();
                      }
                    }}
                    placeholder="Ukuran lain, mis. 3XL"
                    disabled={disabled}
                    className="h-8 text-xs sm:max-w-[13rem]"
                    aria-label="Nama ukuran baru"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddSize}
                    disabled={disabled || !newSize.trim()}
                    className="h-8"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Tambah ukuran
                  </Button>
                </div>

                <div
                  className={cn(
                    "flex items-start gap-2 rounded-md border px-3 py-2 text-xs leading-relaxed",
                    hasMismatch
                      ? "border-amber-200 bg-amber-50 text-amber-800"
                      : hasSizeValue
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-500",
                  )}
                >
                  {hasMismatch ? (
                    <AlertTriangle
                      className="mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : hasSizeValue ? (
                    <Check
                      className="mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Ruler
                      className="mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {hasSizeValue ? (
                      <>
                        Total ukuran{" "}
                        <span className="font-mono-num font-semibold">
                          {sizeTotal}
                        </span>{" "}
                        dari quantity{" "}
                        <span className="font-mono-num font-semibold">
                          {Number.isFinite(quantityNumber) ? quantityNumber : 0}
                        </span>
                        .{" "}
                        {hasMismatch
                          ? "Jumlahnya harus sama sebelum pesanan disimpan."
                          : "Jumlah sudah sesuai."}
                      </>
                    ) : (
                      "Isi hanya ukuran yang digunakan. Kosongkan jika tidak perlu rincian ukuran."
                    )}
                  </span>
                </div>

                <FieldError
                  id={`item-${index}-size-error`}
                  message={sizeError}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderForm({
  mode = "create",
  defaultValues,
  onSubmit,
  isSubmitting = false,
  serverErrors,
  onCancel,
}) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    unregister,
    clearErrors,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: normalizeDefaultValues(defaultValues),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = useWatch({ control, name: "items" }) ?? [];
  const orderDate = useWatch({ control, name: "order_date" });
  const [formLevelErrors, setFormLevelErrors] = useState([]);

  const busy = isSubmitting || isFormSubmitting;
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!serverErrors) {
      setFormLevelErrors([]);
      return;
    }

    const unmapped = [];

    Object.entries(serverErrors).forEach(([field, message]) => {
      if (!message) return;
      const target = resolveServerField(field);

      if (target) {
        setError(target, { type: "server", message });
      } else {
        unmapped.push(message);
      }
    });

    setFormLevelErrors(unmapped);
  }, [serverErrors, setError]);

  const summary = useMemo(() => {
    const lines = (watchedItems ?? []).map((item, index) => {
      const quantity = Number(item?.quantity) || 0;
      const price = Number(item?.unit_price) || 0;

      return {
        index,
        name: item?.product_type?.trim() || `Item ${index + 1}`,
        quantity,
        price,
        subtotal: quantity * price,
      };
    });

    return {
      lines,
      count: lines.length,
      totalQuantity: lines.reduce((total, line) => total + line.quantity, 0),
      totalAmount: lines.reduce((total, line) => total + line.subtotal, 0),
    };
  }, [watchedItems]);

  const submitForm = handleSubmit(async (values) => {
    clearErrors();
    let hasSizeMismatch = false;

    (values.items ?? []).forEach((item, index) => {
      const breakdown = toSizeBreakdown(item.size_breakdown);
      if (!breakdown) return;

      const total = Object.values(breakdown).reduce(
        (sum, quantity) => sum + quantity,
        0,
      );
      const quantity = Number(item.quantity);

      if (Number.isFinite(quantity) && total !== quantity) {
        setError(`items.${index}.size_breakdown`, {
          type: "validate",
          message: `Jumlah ukuran (${total}) harus sama dengan quantity (${quantity}).`,
        });
        hasSizeMismatch = true;
      }
    });

    if (hasSizeMismatch) return;

    await onSubmit(buildPayload(values));
  });

  return (
    <form
      onSubmit={submitForm}
      noValidate
      className="grid w-full items-start gap-6 lg:grid-cols-12"
    >
      <div className="min-w-0 space-y-6 lg:col-span-8">
        {formLevelErrors.length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700"
          >
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-medium">Pesanan belum dapat disimpan.</p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs leading-relaxed">
                {formLevelErrors.map((message, index) => (
                  <li key={`${message}-${index}`}>{message}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <Card className="gap-0 overflow-hidden rounded-xl border-slate-200/80 py-0 shadow-xs">
          <SectionHeader
            step={1}
            icon={User}
            title="Informasi Pelanggan & Kanal"
            description="Identitas pelanggan dan kanal tempat pesanan masuk."
          />

          <div className="grid gap-4 px-4 py-5 sm:grid-cols-2 sm:px-5">
            <div className="min-w-0">
              <FieldLabel htmlFor="customer_name" required>
                Nama Pelanggan
              </FieldLabel>
              <Input
                id="customer_name"
                autoComplete="off"
                placeholder="Nama lengkap pelanggan"
                className={cn(
                  "mt-2 h-9",
                  errors.customer_name &&
                    "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                )}
                disabled={busy}
                aria-invalid={errors.customer_name ? "true" : undefined}
                aria-describedby={
                  errors.customer_name ? "customer_name-error" : undefined
                }
                {...register("customer_name", {
                  validate: {
                    required: (value) =>
                      Boolean(value?.trim()) || "Nama pelanggan wajib diisi.",
                    minLength: (value) =>
                      value?.trim().length >= 2 ||
                      "Nama pelanggan minimal 2 karakter.",
                    maxLength: (value) =>
                      value?.trim().length <= 120 ||
                      "Nama pelanggan maksimal 120 karakter.",
                  },
                })}
              />
              <FieldError
                id="customer_name-error"
                message={errors.customer_name?.message}
              />
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="customer_contact" required>
                Nomor Kontak
              </FieldLabel>
              <Input
                id="customer_contact"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder="081234567890"
                className={cn(
                  "font-mono-num mt-2 h-9",
                  errors.customer_contact &&
                    "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                )}
                disabled={busy}
                aria-invalid={errors.customer_contact ? "true" : undefined}
                aria-describedby={
                  errors.customer_contact
                    ? "customer_contact-error"
                    : undefined
                }
                {...register("customer_contact", {
                  validate: {
                    required: (value) =>
                      Boolean(value?.trim()) || "Nomor kontak wajib diisi.",
                    pattern: (value) =>
                      CONTACT_PATTERN.test(value.trim()) ||
                      "Nomor kontak harus 8-20 karakter angka, +, -, atau spasi.",
                  },
                })}
              />
              <FieldError
                id="customer_contact-error"
                message={errors.customer_contact?.message}
              />
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="customer_segment" optional>
                Segmen Pelanggan
              </FieldLabel>
              <div className="mt-2">
                <SelectField
                  id="customer_segment"
                  control={control}
                  name="customer_segment"
                  options={CUSTOMER_SEGMENTS}
                  placeholder="Pilih segmen"
                  allowEmpty
                  emptyLabel="Tidak ditentukan"
                  error={errors.customer_segment?.message}
                  disabled={busy}
                />
              </div>
              <FieldError
                id="customer_segment-error"
                message={errors.customer_segment?.message}
              />
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="order_channel" required>
                Kanal Pemesanan
              </FieldLabel>
              <div className="mt-2">
                <SelectField
                  id="order_channel"
                  control={control}
                  name="order_channel"
                  options={ORDER_CHANNELS}
                  placeholder="Pilih kanal"
                  rules={{ required: "Kanal pemesanan wajib diisi." }}
                  error={errors.order_channel?.message}
                  disabled={busy}
                />
              </div>
              <FieldError
                id="order_channel-error"
                message={errors.order_channel?.message}
              />
            </div>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-xl border-slate-200/80 py-0 shadow-xs">
          <SectionHeader
            step={2}
            icon={CalendarDays}
            title="Jadwal & Penyerahan"
            description="Deadline tidak boleh lebih awal dari tanggal pesanan."
          />

          <div className="grid gap-4 px-4 py-5 sm:grid-cols-2 sm:px-5">
            <div className="min-w-0">
              <FieldLabel htmlFor="order_date" required>
                Tanggal Pesanan
              </FieldLabel>
              <Input
                id="order_date"
                type="date"
                className={cn(
                  "font-mono-num mt-2 h-9",
                  errors.order_date &&
                    "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                )}
                disabled={busy}
                aria-invalid={errors.order_date ? "true" : undefined}
                aria-describedby={
                  errors.order_date ? "order_date-error" : undefined
                }
                {...register("order_date", {
                  required: "Tanggal pesanan wajib diisi.",
                })}
              />
              <FieldError
                id="order_date-error"
                message={errors.order_date?.message}
              />
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="deadline_date" required>
                Deadline
              </FieldLabel>
              <Input
                id="deadline_date"
                type="date"
                min={orderDate || undefined}
                className={cn(
                  "font-mono-num mt-2 h-9",
                  errors.deadline_date &&
                    "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                )}
                disabled={busy}
                aria-invalid={errors.deadline_date ? "true" : undefined}
                aria-describedby={
                  errors.deadline_date ? "deadline_date-error" : undefined
                }
                {...register("deadline_date", {
                  required: "Deadline wajib diisi.",
                  deps: ["order_date"],
                  validate: (value, formValues) =>
                    !value ||
                    !formValues.order_date ||
                    value >= formValues.order_date ||
                    "Deadline tidak boleh lebih awal dari tanggal pesanan.",
                })}
              />
              <FieldError
                id="deadline_date-error"
                message={errors.deadline_date?.message}
              />
            </div>

            <div className="min-w-0 sm:col-span-2 sm:max-w-xs">
              <FieldLabel htmlFor="delivery_method" required>
                Metode Penyerahan
              </FieldLabel>
              <div className="mt-2">
                <SelectField
                  id="delivery_method"
                  control={control}
                  name="delivery_method"
                  options={DELIVERY_METHODS}
                  placeholder="Pilih metode"
                  rules={{ required: "Metode penyerahan wajib diisi." }}
                  error={errors.delivery_method?.message}
                  disabled={busy}
                />
              </div>
              <FieldError
                id="delivery_method-error"
                message={errors.delivery_method?.message}
              />
            </div>

            <div className="min-w-0 sm:col-span-2">
              <FieldLabel htmlFor="notes" optional>
                Catatan Umum
              </FieldLabel>
              <Textarea
                id="notes"
                className="mt-2 min-h-24"
                placeholder="Instruksi tambahan untuk pesanan ini, mis. permintaan pengiriman."
                disabled={busy}
                {...register("notes", {
                  maxLength: {
                    value: 2000,
                    message: "Catatan umum maksimal 2000 karakter.",
                  },
                })}
              />
              <FieldError
                id="notes-error"
                message={errors.notes?.message}
              />
            </div>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-xl border-slate-200/80 py-0 shadow-xs">
          <SectionHeader
            step={3}
            icon={Package}
            title="Daftar Item Produk"
            description={`${fields.length} jenis item. Minimal satu item per pesanan.`}
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append(createEmptyItem())}
                disabled={busy}
                className="h-8 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Tambah Item
              </Button>
            }
          />

          <div className="space-y-4 px-4 py-5 sm:px-5">
            {fields.map((field, index) => (
              <OrderItemCard
                key={field.id}
                index={index}
                control={control}
                register={register}
                errors={errors}
                setValue={setValue}
                unregister={unregister}
                clearErrors={clearErrors}
                onRemove={() => remove(index)}
                canRemove={fields.length > 1}
                disabled={busy}
              />
            ))}
          </div>
        </Card>
      </div>

      <aside className="min-w-0 lg:sticky lg:top-6 lg:col-span-4 lg:self-start">
        <Card className="gap-0 overflow-hidden rounded-xl border-slate-200/80 py-0 shadow-sm">
          <div className="border-b border-slate-200/70 px-4 py-4 sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                <Calculator className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold tracking-tight text-slate-900">
                  Ringkasan Pesanan
                </h2>
                <p className="text-[11px] text-slate-500">
                  Perhitungan sementara di browser
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 px-4 py-4 sm:px-5">
            <dl className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2">
                <dt className="text-[11px] text-slate-500">Jenis item</dt>
                <dd className="font-mono-num mt-0.5 text-sm font-semibold text-slate-900">
                  {summary.count}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2">
                <dt className="text-[11px] text-slate-500">Total qty</dt>
                <dd className="font-mono-num mt-0.5 text-sm font-semibold text-slate-900">
                  {summary.totalQuantity}
                </dd>
              </div>
            </dl>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Rincian subtotal
              </h3>

              {summary.lines.length > 0 ? (
                <ul className="mt-2 divide-y divide-slate-200/70 overflow-hidden rounded-lg border border-slate-200/80">
                  {summary.lines.map((line) => (
                    <li
                      key={line.index}
                      className="flex items-start justify-between gap-3 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-700">
                          {line.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          <span className="font-mono-num">
                            {line.quantity}
                          </span>{" "}
                          &times;{" "}
                          <span className="font-mono-num">
                            {formatRupiah(line.price)}
                          </span>
                        </p>
                      </div>
                      <span className="font-mono-num shrink-0 text-xs font-medium text-slate-800">
                        {formatRupiah(line.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-3 py-4 text-center text-[11px] text-slate-500">
                  Belum ada item pesanan.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 px-3.5 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-medium text-indigo-900">
                  Total Estimasi
                </span>
                <span
                  className="font-mono-num text-lg font-semibold tracking-tight text-indigo-950"
                  aria-live="polite"
                >
                  {formatRupiah(summary.totalAmount)}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-indigo-700/80">
                Total akhir tetap diverifikasi dan dihitung ulang oleh server
                saat pesanan disimpan.
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Button
                type="submit"
                size="lg"
                disabled={busy}
                className="h-10 w-full"
              >
                {busy ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Save className="size-4" aria-hidden="true" />
                )}
                {isEdit ? "Simpan Perubahan" : "Simpan Pesanan"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={busy}
                className="h-9 w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                Batal
              </Button>
            </div>

            <p className="text-center text-[11px] leading-relaxed text-slate-400">
              Kolom bertanda <span className="text-rose-500">*</span> wajib
              diisi.
            </p>
          </div>
        </Card>
      </aside>
    </form>
  );
}

export default OrderForm;


