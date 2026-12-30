import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { AlertTriangle, KeyRound, Loader2 } from "lucide-react";

import { PasswordInput } from "@/components/shared/PasswordInput";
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
import { Label } from "@/components/ui/label";
import { useResetUserPassword } from "@/hooks/useUsers";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";

export function ResetUserPasswordModal({ open, onOpenChange, user }) {
  const resetPassword = useResetUserPassword();
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    defaultValues: { new_password: "", confirm_password: "" },
  });

  const newPasswordValue = watch("new_password");

  useEffect(() => {
    if (!open) return;
    reset({ new_password: "", confirm_password: "" });
    setServerError(null);
  }, [open, reset]);

  const handleOpenChange = (nextOpen) => {
    if (resetPassword.isPending) return;
    if (!nextOpen) setServerError(null);
    onOpenChange?.(nextOpen);
  };

  const submitForm = handleSubmit((values) => {
    if (!user?.id || resetPassword.isPending) return;
    setServerError(null);

    resetPassword.mutate(
      { id: user.id, payload: { new_password: values.new_password } },
      {
        onSuccess: () => onOpenChange?.(false),
        onError: (error) => setServerError(parseApiError(error)),
      }
    );
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md gap-0 overflow-y-auto rounded-xl border-slate-200/80 bg-card p-0 shadow-lg">
        <DialogHeader className="space-y-2 border-b border-slate-200/70 px-5 py-5 pr-12 text-left sm:px-6">
          <DialogTitle className="flex items-start gap-2.5 text-base font-semibold tracking-tight text-slate-900">
            <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 p-1.5 text-neutral-700">
              <KeyRound className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 break-words">Reset Password Admin</span>
          </DialogTitle>
          <DialogDescription className="text-left text-sm leading-relaxed text-slate-500">
            Atur password baru untuk{" "}
            <span className="font-medium text-slate-700">{user?.name || "pengguna ini"}</span>
            {user?.email ? ` (${user.email})` : ""}. Password lama akan langsung tidak berlaku.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submitForm} noValidate>
          <div className="space-y-4 px-5 py-5 sm:px-6">
            {serverError && (
              <Alert variant="destructive">
                <AlertTriangle aria-hidden="true" />
                <AlertTitle>Reset password gagal</AlertTitle>
                <AlertDescription className="text-xs text-rose-800">
                  {serverError.message}
                </AlertDescription>
              </Alert>
            )}

            <div className="min-w-0">
              <Label htmlFor="reset_new_password" className="text-xs font-medium">
                Password Baru <span className="text-rose-500">*</span>
              </Label>
              <div className="mt-2">
                <PasswordInput
                  id="reset_new_password"
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter"
                  className={cn(
                    "h-9",
                    errors.new_password &&
                      "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100"
                  )}
                  toggleClassName="right-2 size-7 hover:bg-neutral-100 hover:text-neutral-700 focus-visible:ring-neutral-200"
                  disabled={resetPassword.isPending}
                  aria-invalid={errors.new_password ? "true" : undefined}
                  aria-describedby={errors.new_password ? "reset-new-password-error" : undefined}
                  {...register("new_password", {
                    required: "Password baru wajib diisi.",
                    minLength: { value: 6, message: "Password baru minimal 6 karakter." },
                  })}
                />
              </div>
              {errors.new_password && (
                <p id="reset-new-password-error" className="mt-1.5 text-xs leading-relaxed text-rose-600">
                  {errors.new_password.message}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <Label htmlFor="reset_confirm_password" className="text-xs font-medium">
                Konfirmasi Password Baru <span className="text-rose-500">*</span>
              </Label>
              <div className="mt-2">
                <PasswordInput
                  id="reset_confirm_password"
                  autoComplete="new-password"
                  placeholder="Ulangi password baru"
                  className={cn(
                    "h-9",
                    errors.confirm_password &&
                      "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100"
                  )}
                  toggleClassName="right-2 size-7 hover:bg-neutral-100 hover:text-neutral-700 focus-visible:ring-neutral-200"
                  disabled={resetPassword.isPending}
                  aria-invalid={errors.confirm_password ? "true" : undefined}
                  aria-describedby={
                    errors.confirm_password ? "reset-confirm-password-error" : undefined
                  }
                  {...register("confirm_password", {
                    required: "Konfirmasi password wajib diisi.",
                    validate: (value) =>
                      value === newPasswordValue || "Konfirmasi password tidak sama.",
                  })}
                />
              </div>
              {errors.confirm_password && (
                <p id="reset-confirm-password-error" className="mt-1.5 text-xs leading-relaxed text-rose-600">
                  {errors.confirm_password.message}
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
              disabled={resetPassword.isPending}
            >
              Batal
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={resetPassword.isPending}>
              {resetPassword.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="size-4" aria-hidden="true" />
              )}
              Simpan Password Baru
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ResetUserPasswordModal;
