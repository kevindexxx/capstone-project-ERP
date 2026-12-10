import {
  Eye,
  ImagePlus,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMockupUpload } from "@/hooks/useMockupUpload";
import {
  ACCEPTED_MOCKUP_EXTENSIONS,
  ACCEPTED_MOCKUP_MIME_TYPES,
  MAX_MOCKUP_FILES,
  MAX_MOCKUP_SIZE_BYTES,
  MAX_MOCKUP_SIZE_MB,
  USE_LOCAL_MOCKUP_PREVIEW,
  deleteMockupImage,
  isPersistedMockupUrl,
  normalizeMockupList,
} from "@/services/uploads.service";
import { cn } from "@/utils/cn";

function formatFileSize(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "0 B";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(value >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
}

function isAcceptedImage(file) {
  const type = String(file?.type || "").toLowerCase();
  if (ACCEPTED_MOCKUP_MIME_TYPES.includes(type)) return true;

  const name = String(file?.name || "").toLowerCase();
  return ACCEPTED_MOCKUP_EXTENSIONS.some((ext) => name.endsWith(ext));
}

function isDuplicateFile(file, existing) {
  return existing.some((item) => {
    const sameName =
      String(item?.filename || "").trim().toLowerCase() ===
      String(file?.name || "").trim().toLowerCase();
    const sameSize = Number(item?.size || 0) === Number(file?.size || 0);
    return sameName && sameSize;
  });
}

function revokeIfBlob(url) {
  if (typeof url === "string" && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Dropzone mockup desain baju (native HTML5 drag & drop).
 */
export function MockupDropzone({
  value = [],
  onChange,
  maxFiles = MAX_MOCKUP_FILES,
  maxSizeMB = MAX_MOCKUP_SIZE_MB,
  disabled = false,
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const localBlobUrlsRef = useRef(new Set());
  // ID/URL mockup yang baru diunggah pada sesi form ini (aman dihapus dari server).
  const sessionUploadedIdsRef = useRef(new Set());
  const sessionUploadedUrlsRef = useRef(new Set());
  const initialItemKeysRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const { uploadMockups, isUploading } = useMockupUpload();

  const items = useMemo(() => normalizeMockupList(value), [value]);
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  const remainingSlots = Math.max(maxFiles - items.length, 0);
  const isBusy = disabled || isUploading;

  // Snapshot item awal (mockup yang sudah tersimpan di pesanan) agar tidak
  // dihapus dari server saat admin hanya melepasnya dari form sebelum Simpan.
  useEffect(() => {
    if (initialItemKeysRef.current !== null) return;
    const initial = Array.isArray(value) ? value : [];
    initialItemKeysRef.current = new Set(
      initial
        .flatMap((item) => {
          if (!item) return [];
          if (typeof item === "string") return [item];
          return [item.id, item.url].filter(
            (v) => v !== undefined && v !== null && v !== "",
          );
        })
        .map((v) => String(v)),
    );
  }, [value]);

  useEffect(() => {
    return () => {
      for (const url of localBlobUrlsRef.current) {
        revokeIfBlob(url);
      }
      localBlobUrlsRef.current.clear();
    };
  }, []);

  const emitChange = (nextItems) => {
    onChange?.(normalizeMockupList(nextItems));
  };

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList ?? []);
    if (files.length === 0 || isBusy) return;

    if (remainingSlots <= 0) {
      toast.error(`Maksimal ${maxFiles} gambar mockup sudah tercapai.`);
      return;
    }

    const accepted = [];
    let invalidTypeCount = 0;
    let oversizedCount = 0;
    let duplicateCount = 0;

    for (const file of files) {
      if (!isAcceptedImage(file)) {
        invalidTypeCount += 1;
        continue;
      }
      if (file.size > maxSizeBytes || file.size > MAX_MOCKUP_SIZE_BYTES) {
        oversizedCount += 1;
        continue;
      }
      if (isDuplicateFile(file, [...items, ...accepted])) {
        duplicateCount += 1;
        continue;
      }
      accepted.push(file);
    }

    const available = Math.max(maxFiles - items.length, 0);
    const toUpload = accepted.slice(0, available);
    const overflowCount = Math.max(accepted.length - toUpload.length, 0);

    if (invalidTypeCount > 0) {
      toast.error(
        `${invalidTypeCount} file ditolak karena format tidak didukung. Gunakan JPG, PNG, atau WEBP.`,
      );
    }
    if (oversizedCount > 0) {
      toast.error(
        `${oversizedCount} file ditolak karena melebihi ${maxSizeMB} MB per file.`,
      );
    }
    if (duplicateCount > 0) {
      toast.error(`${duplicateCount} file duplikat dilewati (nama dan ukuran sama).`);
    }
    if (overflowCount > 0) {
      toast.error(
        `Hanya ${available} slot tersisa. ${overflowCount} file tidak ditambahkan.`,
      );
    }

    if (toUpload.length === 0) {
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    try {
      const uploaded = await uploadMockups(toUpload);
      const normalizedUploaded = normalizeMockupList(uploaded);

      normalizedUploaded.forEach((item) => {
        if (typeof item?.url === "string" && item.url.startsWith("blob:")) {
          localBlobUrlsRef.current.add(item.url);
        }
        // Tandai item yang baru diunggah pada sesi ini agar aman dihapus dari server.
        if (item?.id !== undefined && item?.id !== null && item?.id !== "") {
          sessionUploadedIdsRef.current.add(String(item.id));
        }
        if (typeof item?.url === "string" && item.url) {
          sessionUploadedUrlsRef.current.add(String(item.url));
        }
      });

      emitChange([...items, ...normalizedUploaded]);
      toast.success(
        `${normalizedUploaded.length} mockup berhasil ditambahkan.`,
      );
    } catch {
      // Error toast sudah ditangani oleh useMockupUpload.
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleInputChange = async (event) => {
    await handleFiles(event.target.files);
  };

  const handleDragEnter = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (isBusy) return;
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (isBusy) return;
    event.dataTransfer.dropEffect = "copy";
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (isBusy) return;
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragging(false);
    }
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (isBusy) return;
    await handleFiles(event.dataTransfer?.files);
  };

  const openFilePicker = () => {
    if (isBusy) return;
    inputRef.current?.click();
  };

  const handleRemove = async (targetId) => {
    const target = items.find((item) => String(item.id) === String(targetId));
    if (!target) return;

    if (target?.url) {
      revokeIfBlob(target.url);
      localBlobUrlsRef.current.delete(target.url);
    }

    // Hapus dari UI lebih dulu agar responsif.
    const next = items.filter((item) => String(item.id) !== String(targetId));
    emitChange(next);

    // Hanya file yang BARU diunggah pada sesi form ini yang boleh di-DELETE.
    // Mockup yang sudah tersimpan di pesanan (data awal/edit) tidak dihapus
    // dari server sebelum form disimpan, agar klik Batal tidak merusak data.
    const targetIdStr = String(target.id ?? "");
    const targetUrlStr = String(target.url ?? "");
    const wasUploadedThisSession =
      sessionUploadedIdsRef.current.has(targetIdStr) ||
      sessionUploadedUrlsRef.current.has(targetUrlStr);
    const wasInitialItem =
      initialItemKeysRef.current?.has(targetIdStr) ||
      initialItemKeysRef.current?.has(targetUrlStr);
    const canDeleteFromServer =
      !USE_LOCAL_MOCKUP_PREVIEW &&
      wasUploadedThisSession &&
      !wasInitialItem &&
      isPersistedMockupUrl(targetUrlStr) &&
      target.id !== undefined &&
      target.id !== null &&
      target.id !== "";

    if (canDeleteFromServer) {
      try {
        await deleteMockupImage(target.id);
      } catch {
        // Best-effort: lepaskan dari form tetap berhasil; file yatim bisa
        // dibersihkan nanti di sisi backend/storage.
        toast.error("Mockup dilepas dari form, tetapi gagal dihapus dari server.");
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-900">
            Unggah mockup desain
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Format JPG, PNG, atau WEBP • Maks. {maxSizeMB} MB per file • Hingga{" "}
            {maxFiles} gambar mockup
          </p>
        </div>
        <span className="font-mono-num inline-flex shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
          {items.length} / {maxFiles} gambar terlampir
        </span>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        className="sr-only"
        onChange={handleInputChange}
        disabled={isBusy}
      />

      <div
        role="button"
        tabIndex={isBusy ? -1 : 0}
        aria-label="Unggah gambar mockup desain"
        aria-disabled={isBusy}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (isBusy) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openFilePicker();
          }
        }}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-6 text-center transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200",
          isBusy
            ? "cursor-not-allowed opacity-70"
            : "cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/30",
          isDragging && !isBusy && "border-indigo-500 bg-indigo-50/70",
        )}
      >
        <div className="mx-auto flex max-w-md flex-col items-center">
          <span
            className={cn(
              "flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-xs",
              isDragging && !isBusy && "border-indigo-200 text-indigo-600",
            )}
          >
            {isUploading ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : isDragging ? (
              <ImagePlus className="size-5" aria-hidden="true" />
            ) : (
              <UploadCloud className="size-5" aria-hidden="true" />
            )}
          </span>

          <p className="mt-3 text-sm font-medium text-slate-800">
            {isUploading
              ? "Mengunggah mockup..."
              : isDragging
                ? "Lepaskan gambar mockup di sini"
                : "Seret & lepas gambar mockup ke sini"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            {isUploading
              ? "Mohon tunggu, file sedang diproses."
              : "atau klik area ini untuk memilih file dari perangkat Anda."}
          </p>

          {!isUploading && (
            <span className="mt-4 inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs">
              Pilih Gambar
            </span>
          )}
        </div>
      </div>

      {items.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-600">
              Preview mockup
            </p>
            <p className="text-[11px] text-slate-400">
              Urutan gambar mengikuti urutan unggah.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item, index) => (
              <div
                key={item.id ?? `${item.filename}-${index}`}
                className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs"
              >
                <div className="relative aspect-[4/3] bg-slate-100">
                  <img
                    src={item.url}
                    alt={item.filename || `Mockup ${index + 1}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.style.display = "none";
                      const fallback = event.currentTarget.nextElementSibling;
                      if (fallback?.dataset?.imgFallback === "true") {
                        fallback.classList.remove("hidden");
                        fallback.classList.add("flex");
                      }
                    }}
                  />
                  <div
                    data-img-fallback="true"
                    className="absolute inset-0 hidden items-center justify-center bg-slate-100 px-3 text-center"
                    aria-hidden="true"
                  >
                    <div className="text-slate-400">
                      <ImagePlus className="mx-auto size-6" />
                      <p className="mt-2 text-[10px] font-medium">Gambar tidak dapat dimuat</p>
                    </div>
                  </div>

                  <span className="font-mono-num absolute left-2 top-2 inline-flex items-center rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    #{index + 1}
                  </span>

                  <div className="absolute right-2 top-2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="inline-flex size-7 items-center justify-center rounded-md border border-white/70 bg-white/90 text-slate-600 shadow-xs transition-colors hover:bg-white hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
                      aria-label={`Lihat mockup ${item.filename || index + 1}`}
                      disabled={isBusy}
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="inline-flex size-7 items-center justify-center rounded-md border border-rose-200 bg-white/90 text-rose-600 shadow-xs transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
                      aria-label={`Hapus mockup ${item.filename || index + 1}`}
                      disabled={isBusy}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/55 backdrop-blur-[1px]">
                      <Loader2 className="size-5 animate-spin text-indigo-600" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="space-y-1 px-2.5 py-2.5">
                  <p
                    className="truncate text-[11px] font-medium text-slate-700"
                    title={item.filename || `Mockup ${index + 1}`}
                  >
                    {item.filename || `Mockup ${index + 1}`}
                  </p>
                  <p className="font-mono text-[10px] leading-none text-slate-400">
                    {formatFileSize(item.size)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog
        open={Boolean(previewItem)}
        onOpenChange={(open) => {
          if (!open) setPreviewItem(null);
        }}
      >
        <DialogContent className="max-w-3xl border-slate-200/80 bg-white p-0 sm:p-0">
          <DialogHeader className="border-b border-slate-200/70 px-4 py-4 pr-12 sm:px-5">
            <DialogTitle className="truncate text-base text-slate-900">
              {previewItem?.filename || "Preview Mockup"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Preview gambar mockup desain baju.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[75vh] overflow-auto bg-slate-50 p-4 sm:p-5">
            <div key={previewItem?.id ?? previewItem?.url ?? "preview"}>
              {previewItem?.url ? (
                <img
                  src={previewItem.url}
                  alt={previewItem.filename || "Preview mockup"}
                  className="mx-auto max-h-[68vh] w-auto max-w-full rounded-lg border border-slate-200 bg-white object-contain"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.alt = "Gambar mockup tidak dapat dimuat";
                    event.currentTarget.style.display = "none";
                    const fallback = event.currentTarget.parentElement?.querySelector("[data-preview-fallback='true']");
                    if (fallback) fallback.classList.remove("hidden");
                  }}
                />
              ) : null}
              <div
                data-preview-fallback="true"
                className="hidden rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center text-sm text-slate-500"
              >
                Gambar mockup tidak dapat dimuat.
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default MockupDropzone;
