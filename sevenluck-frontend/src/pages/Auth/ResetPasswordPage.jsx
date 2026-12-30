import { AlertTriangle, ArrowLeft, CheckCircle2, Loader2, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/auth.service";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";

const ASSET_BASE = `${import.meta.env.BASE_URL}assets/login`;
const LOGO_SRC = `${ASSET_BASE}/logo-sevenluck-apparel.png`;

function BrandLogo({ className }) {
  return (
    <img
      src={LOGO_SRC}
      alt="Sevenluck Apparel"
      width={800}
      height={368}
      decoding="async"
      className={cn("w-auto select-none object-contain", className)}
    />
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = (searchParams.get("token") || "").trim();
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: { new_password: "", confirm_password: "" },
  });

  const newPasswordValue = watch("new_password");

  const onSubmit = async ({ new_password }) => {
    setServerError("");
    try {
      const res = await authService.resetPassword({
        token,
        new_password,
      });
      setSuccess(true);
      toast.success(res?.message || "Password berhasil direset.");
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (error) {
      const parsed = parseApiError(error);
      const message =
        parsed.code === "NETWORK_ERROR"
          ? "Tidak dapat terhubung ke server. Coba lagi."
          : parsed.message;
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-yellow-50/60 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo className="h-14 sm:h-16" />
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-neutral-900">
            Buat Password Baru
          </h1>
          <span
            aria-hidden="true"
            className="mx-auto mt-3 block h-1 w-12 rounded-full bg-yellow-400"
          />
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            Masukkan password baru untuk akun Sevenluck ERP Anda.
          </p>
        </div>

        {!token ? (
          <div className="mt-8 space-y-5">
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p className="min-w-0 leading-relaxed">
                Tautan reset password tidak valid atau tidak ditemukan. Silakan
                ajukan permintaan reset password baru.
              </p>
            </div>
            <Link
              to="/forgot-password"
              className="flex items-center justify-center gap-2 text-sm font-medium text-neutral-900 underline-offset-4 hover:underline"
            >
              Ajukan tautan reset baru
            </Link>
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke halaman masuk
            </Link>
          </div>
        ) : success ? (
          <div className="mt-8 space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-medium">Password berhasil direset</p>
                  <p className="mt-1 leading-relaxed">
                    Anda akan diarahkan ke halaman masuk...
                  </p>
                </div>
              </div>
            </div>
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Ke halaman masuk sekarang
            </Link>
          </div>
        ) : (
          <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p className="min-w-0 leading-relaxed">{serverError}</p>
              </div>
            )}

            <div>
              <Label
                htmlFor="new_password"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-600"
              >
                Password Baru
              </Label>
              <div className="group relative mt-1">
                <PasswordInput
                  id="new_password"
                  autoComplete="new-password"
                  autoFocus
                  placeholder="Minimal 6 karakter"
                  leftIcon={LockKeyhole}
                  className={cn(
                    "h-12 rounded-none border-0 border-b border-neutral-300 bg-transparent px-0 pl-8 pr-10 text-base shadow-none placeholder:text-neutral-400 focus-visible:border-neutral-950 focus-visible:ring-0",
                    errors.new_password && "border-rose-400 focus-visible:border-rose-500"
                  )}
                  toggleClassName="hover:bg-yellow-100 hover:text-neutral-950 focus-visible:ring-yellow-300"
                  disabled={isSubmitting}
                  aria-invalid={errors.new_password ? "true" : "false"}
                  aria-describedby={errors.new_password ? "new-password-error" : undefined}
                  {...register("new_password", {
                    required: "Password baru wajib diisi.",
                    minLength: {
                      value: 6,
                      message: "Password baru minimal 6 karakter.",
                    },
                  })}
                />
              </div>
              {errors.new_password && (
                <p id="new-password-error" className="mt-1.5 text-xs text-rose-600">
                  {errors.new_password.message}
                </p>
              )}
            </div>

            <div>
              <Label
                htmlFor="confirm_password"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-600"
              >
                Konfirmasi Password Baru
              </Label>
              <div className="group relative mt-1">
                <PasswordInput
                  id="confirm_password"
                  autoComplete="new-password"
                  placeholder="Ulangi password baru"
                  leftIcon={LockKeyhole}
                  className={cn(
                    "h-12 rounded-none border-0 border-b border-neutral-300 bg-transparent px-0 pl-8 pr-10 text-base shadow-none placeholder:text-neutral-400 focus-visible:border-neutral-950 focus-visible:ring-0",
                    errors.confirm_password && "border-rose-400 focus-visible:border-rose-500"
                  )}
                  toggleClassName="hover:bg-yellow-100 hover:text-neutral-950 focus-visible:ring-yellow-300"
                  disabled={isSubmitting}
                  aria-invalid={errors.confirm_password ? "true" : "false"}
                  aria-describedby={
                    errors.confirm_password ? "confirm-password-error" : undefined
                  }
                  {...register("confirm_password", {
                    required: "Konfirmasi password wajib diisi.",
                    validate: (value) =>
                      value === newPasswordValue || "Konfirmasi password tidak sama.",
                  })}
                />
              </div>
              {errors.confirm_password && (
                <p id="confirm-password-error" className="mt-1.5 text-xs text-rose-600">
                  {errors.confirm_password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-xl bg-neutral-950 text-base font-semibold text-white hover:bg-neutral-800"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Menyimpan password...
                </>
              ) : (
                "Simpan Password Baru"
              )}
            </Button>

            <Link
              to="/login"
              className="flex items-center justify-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke halaman masuk
            </Link>
          </form>
        )}
      </div>
    </main>
  );
}

export default ResetPasswordPage;
