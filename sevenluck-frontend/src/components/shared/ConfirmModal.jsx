import { AlertTriangle, Loader2 } from "lucide-react";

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
import { cn } from "@/utils/cn";

/**
 * Dialog konfirmasi untuk aksi sensitif.
 * @param {boolean} open
 * @param {(open: boolean) => void} onOpenChange
 * @param {string} title
 * @param {string} [description]
 * @param {string} [confirmText]
 * @param {"default"|"destructive"} [variant]
 * @param {boolean} [isLoading]
 * @param {() => void} onConfirm
 */
export function ConfirmModal({
  open,
  onOpenChange,
  title = "Konfirmasi tindakan",
  description = "Apakah Anda yakin ingin melanjutkan tindakan ini?",
  confirmText = "Konfirmasi",
  cancelText = "Batal",
  variant = "default",
  isLoading = false,
  onConfirm,
}) {
  const isDestructive = variant === "destructive";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-busy={isLoading}
        className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-xl border-slate-200/80 bg-card p-0 shadow-lg sm:max-w-md"
      >
        <DialogHeader className="space-y-3 border-b border-slate-200/70 px-5 py-5 sm:px-6">
          <DialogTitle className="flex items-start gap-3 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            {isDestructive && (
              <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-xl border border-rose-200/70 bg-rose-50 p-2 text-rose-600">
                <AlertTriangle className="size-4" aria-hidden="true" />
              </span>
            )}
            <span className="min-w-0 break-words">{title}</span>
          </DialogTitle>
          {description && (
            <DialogDescription className="text-left text-sm leading-relaxed text-slate-500">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        <DialogFooter className="flex flex-col-reverse gap-2.5 border-t border-slate-200/70 bg-slate-50/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
              disabled={isLoading}
            >
              {cancelText}
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant={isDestructive ? "destructive" : "default"}
            className={cn("w-full sm:w-auto")}
            disabled={isLoading}
            onClick={onConfirm}
          >
            {isLoading && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ConfirmModal;
