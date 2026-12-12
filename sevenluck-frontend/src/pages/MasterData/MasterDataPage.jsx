import { useMemo, useState } from "react";
import {
  Boxes,
  Loader2,
  Pencil,
  Plus,
  Power,
  PowerOff,
  Search,
  X,
} from "lucide-react";

import { MasterProductDialog } from "@/components/master-data/MasterProductDialog";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useDeleteMasterProduct,
  useMasterProducts,
  useUpdateMasterProduct,
} from "@/hooks/useMasterProducts";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatDate, formatRupiah } from "@/utils/formatters";

function StatusBadge({ active }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
        active
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-slate-100 text-slate-500",
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          active ? "bg-emerald-500" : "bg-slate-400",
        )}
        aria-hidden="true"
      />
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}

function CategoryBadge({ category }) {
  if (!category) {
    return <span className="text-xs text-slate-400">—</span>;
  }

  return (
    <span className="inline-flex max-w-full items-center truncate rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
      {category}
    </span>
  );
}

function ProductIdentity({ product }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-yellow-200 bg-yellow-100 text-amber-700"
        aria-hidden="true"
      >
        <Boxes className="size-4" />
      </span>
      <div className="min-w-0">
        <p
          className="truncate text-sm font-semibold text-neutral-900"
          title={product.name}
        >
          {product.name}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-slate-500">
          {product.updated_at
            ? `Diperbarui ${formatDate(product.updated_at)}`
            : "Master produk"}
        </p>
      </div>
    </div>
  );
}

function ProductActions({ product, disabled, onEdit, onToggle }) {
  return (
    <div className="flex items-center justify-end gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 border-slate-200 bg-white px-2.5 text-xs text-slate-700 hover:bg-slate-50"
        onClick={() => onEdit(product)}
        disabled={disabled}
        aria-label={`Edit ${product.name}`}
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Edit
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn(
          "h-8 px-2.5 text-xs",
          product.is_active
            ? "border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
            : "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50",
        )}
        onClick={() => onToggle(product)}
        disabled={disabled}
        aria-label={
          product.is_active
            ? `Nonaktifkan ${product.name}`
            : `Aktifkan ${product.name}`
        }
      >
        {product.is_active ? (
          <PowerOff className="size-3.5" aria-hidden="true" />
        ) : (
          <Power className="size-3.5" aria-hidden="true" />
        )}
        {product.is_active ? "Nonaktifkan" : "Aktifkan"}
      </Button>
    </div>
  );
}

export function MasterDataPage() {
  const [search, setSearch] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [dialog, setDialog] = useState({ open: false, product: null });
  const [pendingToggle, setPendingToggle] = useState(null);

  const {
    products,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMasterProducts(
    includeInactive ? { include_inactive: true } : {},
    { fallbackToDefaults: false },
  );

  const updateProduct = useUpdateMasterProduct();
  const deleteProduct = useDeleteMasterProduct();

  const togglePending = deleteProduct.isPending || updateProduct.isPending;

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return products;

    return products.filter(
      (product) =>
        product.name?.toLowerCase().includes(keyword) ||
        product.category?.toLowerCase().includes(keyword),
    );
  }, [products, search]);

  const confirmCopy = useMemo(() => {
    if (!pendingToggle) return null;

    if (pendingToggle.is_active) {
      return {
        title: "Nonaktifkan produk?",
        description: `"${pendingToggle.name}" tidak akan muncul lagi pada dropdown jenis produk di form pesanan. Riwayat pesanan lama tetap aman.`,
        confirmText: "Nonaktifkan",
        variant: "destructive",
      };
    }

    return {
      title: "Aktifkan produk?",
      description: `"${pendingToggle.name}" akan kembali muncul pada dropdown jenis produk di form pesanan.`,
      confirmText: "Aktifkan",
      variant: "default",
    };
  }, [pendingToggle]);

  const openCreate = () => setDialog({ open: true, product: null });
  const openEdit = (product) => setDialog({ open: true, product });

  const handleConfirmToggle = () => {
    if (!pendingToggle) return;

    const target = pendingToggle;
    const clearPending = () => setPendingToggle(null);

    if (target.is_active) {
      deleteProduct.mutate(target.id, {
        onSuccess: clearPending,
        onError: clearPending,
      });
      return;
    }

    updateProduct.mutate(
      { id: target.id, payload: { is_active: true } },
      { onSuccess: clearPending, onError: clearPending },
    );
  };

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Master Data Produk"
        description="Kelola daftar produk kustom dan harga acuan untuk dropdown pemesanan."
        action={
          <Button type="button" onClick={openCreate} className="w-full sm:w-auto">
            <Plus className="size-4" aria-hidden="true" />
            Tambah Produk
          </Button>
        }
      />

      {isLoading ? (
        <LoadingSkeleton preset="table" />
      ) : isError ? (
        <ErrorState
          message={parseApiError(error).message}
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative min-w-0 flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama atau kategori produk..."
                aria-label="Cari master produk"
                className="h-9 pl-9 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                  aria-label="Hapus pencarian"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 self-start text-xs font-medium text-slate-600 sm:self-auto">
              <input
                type="checkbox"
                checked={includeInactive}
                onChange={(event) => setIncludeInactive(event.target.checked)}
                className="size-4 rounded border-slate-300 accent-neutral-950"
              />
              Tampilkan produk nonaktif
            </label>
          </div>

          <div
            className={cn(
              "space-y-4 transition-opacity",
              isFetching && "opacity-70",
            )}
            aria-busy={isFetching}
          >
            {products.length === 0 ? (
              <EmptyState
                icon={Boxes}
                title="Belum ada produk pada filter ini"
                description={
                  includeInactive
                    ? "Tambahkan produk pertama agar PIC dapat memilih jenis produk dan harga acuan langsung dari form pesanan."
                    : "Belum ada produk aktif. Aktifkan opsi tampilkan produk nonaktif untuk melihat daftar lainnya, atau tambahkan produk baru."
                }
                action={
                  <Button type="button" onClick={openCreate}>
                    <Plus className="size-4" aria-hidden="true" />
                    Tambah Produk
                  </Button>
                }
              />
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                icon={Search}
                title="Produk tidak ditemukan"
                description={`Tidak ada produk yang cocok dengan pencarian "${search.trim()}". Coba kata kunci lain atau hapus pencarian.`}
                action={
                  <Button type="button" variant="outline" onClick={() => setSearch("")}>
                    Hapus Pencarian
                  </Button>
                }
              />
            ) : (
              <>
                {/* Desktop / tablet */}
                <div className="hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-sm md:block">
                  <table className="w-full min-w-[760px] table-fixed">
                    <caption className="sr-only">
                      Daftar master produk Sevenluck Apparel
                    </caption>
                    <thead className="border-b border-neutral-200 bg-neutral-50/80">
                      <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                        <th
                          scope="col"
                          className="w-[30%] px-3 py-3 font-semibold"
                        >
                          Nama Produk
                        </th>
                        <th
                          scope="col"
                          className="w-[16%] px-3 py-3 font-semibold"
                        >
                          Kategori
                        </th>
                        <th
                          scope="col"
                          className="w-[18%] px-3 py-3 font-semibold"
                        >
                          Harga Default
                        </th>
                        <th
                          scope="col"
                          className="w-[13%] px-3 py-3 font-semibold"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="w-[23%] px-3 py-3 text-right font-semibold"
                        >
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="transition-colors hover:bg-neutral-50/70"
                        >
                          <td className="px-3 py-3">
                            <ProductIdentity product={product} />
                          </td>
                          <td className="px-3 py-3">
                            <CategoryBadge category={product.category} />
                          </td>
                          <td className="whitespace-nowrap px-3 py-3">
                            <span
                              className={cn(
                                "font-mono-num text-sm font-semibold",
                                product.default_price > 0
                                  ? "text-slate-900"
                                  : "text-slate-400",
                              )}
                            >
                              {formatRupiah(product.default_price)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3">
                            <StatusBadge active={product.is_active} />
                          </td>
                          <td className="px-3 py-3">
                            <ProductActions
                              product={product}
                              disabled={togglePending}
                              onEdit={openEdit}
                              onToggle={setPendingToggle}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="space-y-3 md:hidden">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <ProductIdentity product={product} />
                        </div>
                        <StatusBadge active={product.is_active} />
                      </div>

                      <dl className="mt-3 grid grid-cols-2 gap-2">
                        <div className="min-w-0 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2">
                          <dt className="text-[11px] text-slate-500">
                            Kategori
                          </dt>
                          <dd className="mt-0.5 truncate text-xs font-medium text-slate-700">
                            {product.category || "—"}
                          </dd>
                        </div>
                        <div className="min-w-0 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2">
                          <dt className="text-[11px] text-slate-500">
                            Harga Default
                          </dt>
                          <dd
                            className={cn(
                              "font-mono-num mt-0.5 truncate text-xs font-semibold",
                              product.default_price > 0
                                ? "text-slate-900"
                                : "text-slate-400",
                            )}
                          >
                            {formatRupiah(product.default_price)}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          onClick={() => openEdit(product)}
                          disabled={togglePending}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className={cn(
                            "h-8",
                            product.is_active
                              ? "border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                              : "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50",
                          )}
                          onClick={() => setPendingToggle(product)}
                          disabled={togglePending}
                        >
                          {product.is_active ? (
                            <PowerOff
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Power className="size-3.5" aria-hidden="true" />
                          )}
                          {product.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {isFetching && !isLoading && (
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <Loader2 className="size-3 animate-spin" aria-hidden="true" />
          Memperbarui data...
        </p>
      )}

      <MasterProductDialog
        open={dialog.open}
        product={dialog.product}
        onOpenChange={(open) =>
          setDialog((previous) => ({ ...previous, open }))
        }
      />

      <ConfirmModal
        open={Boolean(pendingToggle)}
        onOpenChange={(open) => {
          if (!open && !togglePending) setPendingToggle(null);
        }}
        title={confirmCopy?.title}
        description={confirmCopy?.description}
        confirmText={confirmCopy?.confirmText}
        variant={confirmCopy?.variant}
        isLoading={togglePending}
        onConfirm={handleConfirmToggle}
      />
    </div>
  );
}

export default MasterDataPage;
