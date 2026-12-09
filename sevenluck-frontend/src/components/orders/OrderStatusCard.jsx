import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Loader2,
  PlayCircle,
  Wallet,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateOrderStatus } from "@/hooks/useOrders";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatRupiah } from "@/utils/formatters";
import {
  NEXT_ORDER_STATUS,
  ORDER_STATUS_FLOW,
  getPaymentSnapshot,
} from "@/utils/orderDetail";

const STEP_META = [
  {
    status: "Baru",
    label: "Baru",
    description: "Pesanan dicatat",
    icon: ClipboardList,
  },
  {
    status: "Diproses",
    label: "Diproses",
    description: "Sedang dikerjakan",
    icon: PlayCircle,
  },
  {
    status: "Selesai",
    label: "Selesai",
    description: "Pesanan tuntas",
    icon: CheckCircle2,
  },
];

function getStatusErrorCopy(error) {
  if (error?.code === "DP_REQUIREMENT_NOT_MET") {
    return {
      title: "DP Minimal 50% Belum Terpenuhi",
      hint: "Catat dan konfirmasi pembayaran DP terlebih dahulu melalui halaman Payments, lalu ulangi perubahan status.",
    };
  }

  if (error?.code === "INVALID_STATUS_TRANSITION") {
    return {
      title: "Transisi Status Tidak Valid",
      hint: "Muat ulang halaman agar status terbaru pesanan tampil, lalu gunakan tombol transisi yang tersedia.",
    };
  }

  return {
    title: "Perubahan Status Gagal",
    hint: "Periksa kembali data pesanan lalu coba lagi.",
  };
}

function StatusStepper({ workStatus }) {
  const currentIndex = Math.max(0, ORDER_STATUS_FLOW.indexOf(workStatus));

  return (
    <ol className="relative grid grid-cols-3 gap-2">
      <div
        aria-hidden="true"
        className="absolute left-[16.6667%] right-[16.6667%] top-4 h-0.5 overflow-hidden rounded-full bg-slate-200"
      >
        <span
          className="block h-full rounded-full bg-emerald-500 transition-[width] duration-300"
          style={{ width: `${(currentIndex / 2) * 100}%` }}
        />
      </div>

      {STEP_META.map((step, index) => {
        const Icon = step.icon;
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isSelesai = workStatus === "Selesai";
        const isActive = isDone || isCurrent;

        return (
          <li
            key={step.status}
            className="relative flex min-w-0 flex-col items-center text-center"
            aria-current={isCurrent ? "step" : undefined}
          >
            <span
              className={cn(
                "relative z-10 flex size-8 items-center justify-center rounded-full border-2 bg-white transition-colors",
                !isActive && "border-slate-200 text-slate-400",
                isDone && "border-emerald-600 bg-emerald-600 text-white",
                isCurrent &&
                  (isSelesai
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-neutral-950 bg-neutral-950 text-white ring-4 ring-neutral-200"),
              )}
            >
              {isDone ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Icon className="size-4" aria-hidden="true" />
              )}
            </span>

            <span
              className={cn(
                "mt-2 text-[11px] font-semibold leading-tight sm:text-xs",
                isActive ? "text-slate-900" : "text-slate-400",
              )}
            >
              {step.label}
            </span>
            <span className="mt-0.5 hidden text-[10px] leading-tight text-slate-500 sm:block">
              {step.description}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Kartu status pengerjaan + aksi transisi status berurutan.
 * Alur valid: Baru -> Diproses -> Selesai (backend tetap memvalidasi ulang).
 *
 * @param {object} order - detail pesanan dari GET /orders/:id
 */
export function OrderStatusCard({ order }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [mutationError, setMutationError] = useState(null);

  const updateStatus = useUpdateOrderStatus();

  const orderId = order?.id;
  const workStatus = order?.work_status ?? "Baru";
  const nextStatus = NEXT_ORDER_STATUS[workStatus] ?? null;
  const payment = getPaymentSnapshot(order);

  const needsDpWarning =
    workStatus === "Baru" &&
    payment.totalAmount > 0 &&
    !payment.isDpMet &&
    Boolean(nextStatus);

  const dpShortfall = Math.max(payment.dpTarget - payment.totalPaid, 0);

  useEffect(() => {
    setDialogOpen(false);
    setNotes("");
    setMutationError(null);
  }, [orderId]);

  const handleOpenChange = (open) => {
    if (updateStatus.isPending) return;
    setDialogOpen(open);
    if (!open) {
      setNotes("");
      setMutationError(null);
    }
  };

  const handleSubmit = () => {
    if (!orderId || !nextStatus || updateStatus.isPending) return;

    const trimmedNotes = notes.trim();

    updateStatus.mutate(
      {
        id: orderId,
        payload: {
          work_status: nextStatus,
          ...(trimmedNotes ? { notes: trimmedNotes } : {}),
        },
      },
      {
        onSuccess: () => {
          setDialogOpen(false);
          setNotes("");
          setMutationError(null);
        },
        onError: (error) => {
          setMutationError(parseApiError(error));
        },
      },
    );
  };

  const errorCopy = mutationError ? getStatusErrorCopy(mutationError) : null;

  return (
    <>
      <section
        aria-labelledby="order-status-card-title"
        className="overflow-hidden rounded-xl border border-slate-200/80 bg-card shadow-sm"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="order-status-card-title"
              className="text-sm font-semibold tracking-tight text-slate-900"
            >
              Status Pengerjaan
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Perubahan status mengikuti alur berurutan.
            </p>
          </div>
          <StatusBadge type="work" status={workStatus} />
        </div>

        <div className="space-y-4 px-5 py-5">
          <StatusStepper workStatus={workStatus} />

          {needsDpWarning && (
            <div
              role="status"
              className="rounded-lg border border-amber-200/80 bg-amber-50/70 px-3.5 py-3 text-amber-900"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-semibold leading-snug">
                    DP minimal 50% belum terpenuhi
                  </p>
                  <p className="text-[11px] leading-relaxed text-amber-800">
                    Pesanan belum memenuhi syarat DP minimal 50% sebelum masuk
                    Diproses. Kurang{" "}
                    <span className="font-mono-num font-semibold">
                      {formatRupiah(dpShortfall)}
                    </span>{" "}
                    dari target DP{" "}
                    <span className="font-mono-num font-semibold">
                      {formatRupiah(payment.dpTarget)}
                    </span>
                    .
                  </p>
                </div>
              </div>
            </div>
          )}

          {workStatus === "Baru" && nextStatus && (
            <Button
              type="button"
              size="lg"
              className="h-auto min-h-11 w-full whitespace-normal! py-2.5 text-center leading-snug [&_svg]:shrink-0 bg-neutral-950 text-white shadow-xs hover:bg-neutral-800"
              onClick={() => setDialogOpen(true)}
            >
              <PlayCircle aria-hidden="true" />
              Mulai Proses Pesanan (Diproses)
            </Button>
          )}

          {workStatus === "Diproses" && nextStatus && (
            <Button
              type="button"
              size="lg"
              className="h-11 w-full bg-emerald-600 text-white shadow-xs hover:bg-emerald-700"
              onClick={() => setDialogOpen(true)}
            >
              <CheckCircle2 aria-hidden="true" />
              Tandai Selesai
            </Button>
          )}

          {workStatus === "Selesai" && (
            <div className="flex items-center gap-3 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                <CheckCircle2 className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-emerald-900">
                  Pengerjaan telah selesai
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-800">
                  Pesanan sudah ditandai tuntas oleh PIC.
                </p>
              </div>
            </div>
          )}

          {!nextStatus && workStatus !== "Selesai" && (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-500">
              Status pesanan tidak dikenali. Muat ulang halaman untuk
              menyegarkan data.
            </p>
          )}
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent
          aria-busy={updateStatus.isPending}
          className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-xl border-slate-200/80 bg-card p-0 shadow-lg sm:max-w-md"
        >
          <DialogHeader className="space-y-2 border-b border-slate-200/70 px-5 py-5 text-left sm:px-6">
            <DialogTitle className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              Ubah status ke &quot;{nextStatus}&quot;?
            </DialogTitle>
            <DialogDescription className="text-left text-sm leading-relaxed text-slate-500">
              Status pesanan akan diperbarui dan tercatat pada riwayat perubahan.
              Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-5 py-5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3.5 py-3">
              <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Transisi
              </span>
              <StatusBadge type="work" status={workStatus} />
              <ArrowRight
                className="size-3.5 text-slate-400"
                aria-hidden="true"
              />
              <StatusBadge type="work" status={nextStatus} />
            </div>

            {errorCopy && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200/80 bg-rose-50/70 px-3.5 py-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0 text-rose-600"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-semibold text-rose-900">
                      {errorCopy.title}
                    </p>
                    <p className="text-[11px] leading-relaxed text-rose-800">
                      {mutationError?.message}
                    </p>
                    <p className="text-[11px] leading-relaxed text-rose-800">
                      {errorCopy.hint}
                    </p>
                    {mutationError?.code === "DP_REQUIREMENT_NOT_MET" && (
                      <Link
                        to="/payments"
                        className="inline-flex items-center gap-1 pt-0.5 text-[11px] font-semibold text-rose-900 underline underline-offset-2 hover:text-rose-950"
                      >
                        <Wallet className="size-3" aria-hidden="true" />
                        Buka halaman Payments
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div>
              <Label
                htmlFor="status-change-notes"
                className="text-xs font-medium text-slate-700"
              >
                Catatan perubahan status
                <span className="font-normal text-slate-400">(opsional)</span>
              </Label>
              <Textarea
                id="status-change-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Mis. Bahan sudah diterima, mulai proses sablon."
                className="mt-2"
                disabled={updateStatus.isPending}
              />
              <p className="mt-1 text-right text-[11px] text-slate-400">
                {notes.length}/500
              </p>
            </div>
          </div>

          <DialogFooter className="flex flex-col-reverse gap-2.5 border-t border-slate-200/70 bg-slate-50/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
                disabled={updateStatus.isPending}
              >
                Batal
              </Button>
            </DialogClose>
            <Button
              type="button"
              className="w-full sm:w-auto"
              disabled={updateStatus.isPending}
              onClick={handleSubmit}
            >
              {updateStatus.isPending && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              Konfirmasi Status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default OrderStatusCard;
