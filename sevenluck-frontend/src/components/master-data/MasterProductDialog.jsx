import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  AlertTriangle,
  Loader2,
  PackagePlus,
  Pencil,
  Tag,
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
import {
  useCreateMasterProduct,
  useUpdateMasterProduct,
} from "@/hooks/useMasterProducts";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";

const CATEGORY_OPTIONS = [
  "Atasan",
  "Outerwear",
  "Seragam",
  "Aksesoris",
  "Lainnya",
];

const EMPTY_CATEGORY = "__none__";
const PRODUCT_FIELDS = new Set(["name", "category", "default_price"]);

function getDefaultValues(product) {
  if (!product) {
    return { name: "", category: EMPTY_CATEGORY, default_price: "" };
  }

  return {
    name: product.name ?? "",
    category: product.category || EMPTY_CATEGORY,
    default_price: product.default_price ?? "",
  };
}

function FieldLabel({ htmlFor, children, required = false, optional = false }) {
  return (
    <Label htmlFor={htmlFor} className="flex-wrap text-xs font-medium">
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

function mapServerError(error, setError) {
  const parsed = parseApiError(error);
  let mapped = false;

  Object.entries(parsed.fieldErrors ?? {}).forEach(([field, message]) => {
    if (PRODUCT_FIELDS.has(field) && message) {
      setError(field, { type: "server", message });
      mapped = true;
    }
  });

  if (
    parsed.status === 409 ||
    /sudah ada|sudah terdaftar|conflict/i.test(parsed.message ?? "")
  ) {
    setError("name", { type: "server", message: parsed.message });
    mapped = true;
  }

  return mapped ? null : parsed;
}

/**
 * Dialog tambah/edit master produk. Nama wajib 2-80 karakter, kategori dan
 * harga default opsional.
 */
export function MasterProductDialog({ open, onOpenChange, product = null }) {
  const isEdit = Boolean(product?.id);
  const createProduct = useCreateMasterProduct();
  const updateProduct = useUpdateMasterProduct();
  const mutation = isEdit ? updateProduct : createProduct;
  const [serverError, setServerError] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: getDefaultValues(product),
  });

  useEffect(() => {
    if (!open) return;

    reset(getDefaultValues(product));
    setServerError(null);
  }, [open, product, reset]);

  const categoryOptions =
    product?.category && !CATEGORY_OPTIONS.includes(product.category)
      ? [...CATEGORY_OPTIONS, product.category]
      : CATEGORY_OPTIONS;

  const handleOpenChange = (nextOpen) => {
    if (mutation.isPending) return;
    if (!nextOpen) setServerError(null);
    onOpenChange?.(nextOpen);
  };

  const submitForm = handleSubmit((values) => {
    if (mutation.isPending) return;

    setServerError(null);

    const rawPrice = values.default_price;
    const numericPrice =
      rawPrice === "" || rawPrice === null || rawPrice === undefined
        ? 0
        : Number(rawPrice);

    const payload = {
      name: values.name.trim(),
      category: values.category === EMPTY_CATEGORY ? null : values.category,
      default_price: Number.isFinite(numericPrice) ? numericPrice : 0,
    };

    const callbacks = {
      onSuccess: () => onOpenChange?.(false),
      onError: (error) => {
        setServerError(mapServerError(error, setError));
      },
    };

    if (isEdit) {
      updateProduct.mutate({ id: product.id, payload }, callbacks);
    } else {
      createProduct.mutate(payload, callbacks);
    }
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        aria-busy={mutation.isPending}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg gap-0 overflow-y-auto rounded-xl border-slate-200/80 bg-card p-0 shadow-lg sm:max-w-lg"
      >
        <DialogHeader className="space-y-2 border-b border-slate-200/70 px-5 py-5 pr-12 text-left sm:px-6">
          <DialogTitle className="flex items-start gap-2.5 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg border border-yellow-200 bg-yellow-100 p-1.5 text-amber-700">
              {isEdit ? (
                <Pencil className="size-4" aria-hidden="true" />
              ) : (
                <PackagePlus className="size-4" aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0 break-words">
              {isEdit ? "Edit Produk" : "Tambah Produk"}
            </span>
          </DialogTitle>
          <DialogDescription className="text-left text-sm leading-relaxed text-slate-500">
            {isEdit
              ? "Perbarui detail produk dan harga acuan yang tampil pada dropdown pemesanan."
              : "Daftarkan produk baru agar muncul sebagai pilihan pada form pesanan."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submitForm} noValidate>
          <div className="space-y-4 px-5 py-5 sm:px-6">
            {serverError && (
              <Alert variant="destructive">
                <AlertTriangle aria-hidden="true" />
                <AlertTitle>Master produk gagal disimpan</AlertTitle>
                <AlertDescription className="text-xs text-rose-800">
                  {serverError.message}
                </AlertDescription>
              </Alert>
            )}

            <div className="min-w-0">
              <FieldLabel htmlFor="master-product-name" required>
                Nama Produk
              </FieldLabel>
              <Input
                id="master-product-name"
                type="text"
                autoComplete="off"
                placeholder="Mis. Kaos Sablon Premium"
                className={cn(
                  "mt-2 h-9",
                  errors.name &&
                    "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                )}
                disabled={mutation.isPending}
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={
                  errors.name ? "master-product-name-error" : undefined
                }
                {...register("name", {
                  validate: {
                    required: (value) =>
                      Boolean(value?.trim()) || "Nama produk wajib diisi.",
                    minLength: (value) =>
                      value?.trim().length >= 2 ||
                      "Nama produk minimal 2 karakter.",
                    maxLength: (value) =>
                      value?.trim().length <= 80 ||
                      "Nama produk maksimal 80 karakter.",
                  },
                })}
              />
              <FieldError
                id="master-product-name-error"
                message={errors.name?.message}
              />
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="master-product-category" optional>
                Kategori
              </FieldLabel>
              <div className="mt-2">
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select
                      value={field.value || EMPTY_CATEGORY}
                      onValueChange={field.onChange}
                      onOpenChange={(nextOpen) => {
                        if (!nextOpen) field.onBlur();
                      }}
                      disabled={mutation.isPending}
                    >
                      <SelectTrigger
                        id="master-product-category"
                        aria-invalid={errors.category ? "true" : undefined}
                        aria-describedby={
                          errors.category
                            ? "master-product-category-error"
                            : undefined
                        }
                        className={cn(
                          "h-9",
                          errors.category &&
                            "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                        )}
                      >
                        <SelectValue placeholder="Pilih kategori (opsional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={EMPTY_CATEGORY}>
                          Tanpa kategori
                        </SelectItem>
                        {categoryOptions.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <FieldError
                id="master-product-category-error"
                message={errors.category?.message}
              />
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="master-product-price" optional>
                Harga Default
              </FieldLabel>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                  Rp
                </span>
                <Input
                  id="master-product-price"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  placeholder="0"
                  className={cn(
                    "font-mono-num h-9 pl-9",
                    errors.default_price &&
                      "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                  )}
                  disabled={mutation.isPending}
                  aria-invalid={errors.default_price ? "true" : undefined}
                  aria-describedby={
                    errors.default_price
                      ? "master-product-price-error"
                      : "master-product-price-hint"
                  }
                  {...register("default_price", {
                    validate: {
                      numeric: (value) =>
                        value === "" ||
                        value === null ||
                        value === undefined ||
                        Number.isFinite(Number(value)) ||
                        "Harga default harus berupa angka.",
                      min: (value) =>
                        value === "" ||
                        value === null ||
                        value === undefined ||
                        Number(value) >= 0 ||
                        "Harga default tidak boleh negatif.",
                    },
                  })}
                />
              </div>
              {errors.default_price ? (
                <FieldError
                  id="master-product-price-error"
                  message={errors.default_price?.message}
                />
              ) : (
                <p
                  id="master-product-price-hint"
                  className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500"
                >
                  <Tag
                    className="mt-0.5 size-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>
                    Harga acuan ini otomatis mengisi harga satuan saat produk
                    dipilih di form pesanan. Kosongkan jika belum ditentukan.
                  </span>
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="flex flex-col-reverse gap-2.5 border-t border-slate-200/70 bg-slate-50/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
              onClick={() => handleOpenChange(false)}
              disabled={mutation.isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : isEdit ? (
                <Pencil className="size-4" aria-hidden="true" />
              ) : (
                <PackagePlus className="size-4" aria-hidden="true" />
              )}
              {isEdit ? "Simpan Perubahan" : "Tambah Produk"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default MasterProductDialog;
