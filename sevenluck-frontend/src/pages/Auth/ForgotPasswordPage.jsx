import { AlertTriangle, ArrowLeft, Loader2, Mail, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export function ForgotPasswordPage() {
  const [serverError, setServerError] = useState("");
  const [sentTo, setSentTo] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: { email: "" },
  });

  const onSubmit = async ({ email }) => {
    setServerError("");
    try {
      const res = await authService.forgotPassword({ email: email.trim() });
      const message =
        res?.message || "Jika email terdaftar, tautan reset password telah dikirim.";
      setSentTo(email.trim());
      toast.success(message);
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
            Lupa Password
          </h1>
          <span
            aria-hidden="true"
            className="mx-auto mt-3 block h-1 w-12 rounded-full bg-yellow-400"
          />
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat
            password baru.
          </p>
        </div>

        {sentTo ? (
          <div className="mt-8 space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
              <p className="font-medium">Permintaan diterima</p>
              <p className="mt-1 leading-relaxed">
                Jika <span className="font-semibold">{sentTo}</span> terdaftar,
                tautan reset password telah dikirim. Periksa inbox atau folder
                spam Anda. Tautan berlaku 30 menit.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setSentTo("")}
            >
              Kirim ulang ke email lain
            </Button>
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke halaman masuk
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
                htmlFor="email"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-600"
              >
                Email
              </Label>
              <div className="group relative mt-1">
                <Mail
                  className={cn(
                    "pointer-events-none absolute left-0 top-1/2 size-5 -translate-y-1/2 text-neutral-400 transition-colors group-focus-within:text-neutral-950",
                    errors.email && "text-rose-400"
                  )}
                  aria-hidden="true"
                />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  placeholder="nama@sevenluck.com"
                  className={cn(
                    "h-12 rounded-none border-0 border-b border-neutral-300 bg-transparent px-0 pl-8 text-base shadow-none placeholder:text-neutral-400 focus-visible:border-neutral-950 focus-visible:ring-0",
                    errors.email && "border-rose-400 focus-visible:border-rose-500"
                  )}
                  disabled={isSubmitting}
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  {...register("email", {
                    required: "Email wajib diisi.",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Format email tidak valid.",
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-xs text-rose-600">
                  {errors.email.message}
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
                  Mengirim tautan...
                </>
              ) : (
                <>
                  <Send className="size-4 text-yellow-400" aria-hidden="true" />
                  Kirim Tautan Reset
                </>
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

export default ForgotPasswordPage;
