import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";

const VALUE_POINTS = [
  {
    icon: Wallet,
    title: "Satu alur kerja",
    description: "Pesanan, pembayaran, dan invoice saling terhubung.",
  },
  {
    icon: ShieldCheck,
    title: "Status yang jelas",
    description: "Pengerjaan dan tenggat pesanan mudah dipantau.",
  },
];

function resolveLoginError(error) {
  const parsed = parseApiError(error);

  if (parsed.status === 401 || parsed.code === "UNAUTHORIZED") {
    return "Email atau password tidak valid. Periksa kembali kredensial Anda.";
  }

  if (parsed.code === "NETWORK_ERROR") {
    return "Tidak dapat terhubung ke server. Pastikan backend Sevenluck ERP berjalan, lalu coba lagi.";
  }

  if (parsed.code === "TIMEOUT") {
    return "Server terlalu lama merespons. Silakan coba beberapa saat lagi.";
  }

  return parsed.message;
}

function resolveRedirect(location) {
  const from = location.state?.from;
  if (!from?.pathname || from.pathname === "/login") return "/dashboard";
  return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
}

function BrandMark({ className }) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 5h8l-8 14h8" />
        <path d="M6.5 9.5h3.8M13.7 14.5h3.8" opacity="0.55" />
      </svg>
    </span>
  );
}

function BrandWordmark({ tone = "dark" }) {
  return (
    <div className="min-w-0">
      <p
        className={cn(
          "text-sm font-bold tracking-tight",
          tone === "dark" ? "text-white" : "text-slate-900",
        )}
      >
        Sevenluck
      </p>
      <p
        className={cn(
          "text-[11px] leading-tight",
          tone === "dark" ? "text-slate-400" : "text-slate-500",
        )}
      >
        Apparel ERP
      </p>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async ({ email, password }) => {
    setLoginError("");

    try {
      await login({ email: email.trim(), password });
      toast.success("Berhasil masuk. Selamat bekerja.");
      navigate(resolveRedirect(location), { replace: true });
    } catch (error) {
      const message = resolveLoginError(error);
      setLoginError(message);
      toast.error(message);
    }
  };

  return (
    <main className="fixed inset-0 grid h-dvh w-full overflow-hidden bg-background lg:grid-cols-2">
      {/* Panel brand — desktop */}
      <section className="relative hidden h-full overflow-hidden bg-slate-950 p-8 lg:flex lg:flex-col lg:justify-between xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:48px_48px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/3 size-72 rounded-full bg-indigo-600/20 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <BrandMark />
          <BrandWordmark />
        </div>

        <div className="relative max-w-lg">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300">
            Sevenluck Apparel ERP
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
            Operasional pesanan yang rapi, dari brief hingga invoice.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Ruang kerja internal untuk tim Sevenluck Apparel. Fokus pada
            pesanan, pembayaran, dan laporan penjualan tanpa berpindah-pindah
            alat.
          </p>

          <ul className="mt-6 space-y-4">
            {VALUE_POINTS.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-indigo-300">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-100">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[11px] text-slate-500">
          Capstone Project Asah 2026 &middot; Tim A26-CS180
        </p>
      </section>

      {/* Panel form — desktop & mobile */}
      <section className="flex h-full min-h-0 flex-col bg-white">
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200/80 px-5 py-3 lg:hidden">
          <BrandMark />
          <BrandWordmark tone="light" />
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto overscroll-contain p-6 sm:p-8">
          <div className="my-auto w-full max-w-[26rem]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700">
              <LockKeyhole className="size-3" aria-hidden="true" />
              Akses internal
            </span>

            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              Masuk ke Sevenluck ERP
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              Gunakan email dan password yang diberikan admin internal.
            </p>

            <form
              className="mt-6 space-y-4"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              {loginError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
                >
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="min-w-0 leading-relaxed">{loginError}</p>
                </div>
              )}

              <div>
                <Label htmlFor="email">Email</Label>
                <div className="relative mt-2">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    placeholder="nama@sevenluck.com"
                    className={cn(
                      "h-10 pl-10",
                      errors.email &&
                        "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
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

              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative mt-2">
                  <LockKeyhole
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    className={cn(
                      "h-10 pl-10 pr-11",
                      errors.password &&
                        "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                    )}
                    disabled={isSubmitting}
                    aria-invalid={errors.password ? "true" : "false"}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    {...register("password", {
                      required: "Password wajib diisi.",
                      minLength: {
                        value: 6,
                        message: "Password minimal 6 karakter.",
                      },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-100 disabled:opacity-50"
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Tampilkan password"
                    }
                    aria-pressed={showPassword}
                    disabled={isSubmitting}
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="mt-1.5 text-xs text-rose-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-1 h-10 w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Memverifikasi...
                  </>
                ) : (
                  <>
                    Masuk
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-6 border-t border-slate-200/80 pt-4 text-center text-xs leading-relaxed text-slate-500">
              Akses khusus staf internal Sevenluck Apparel. Hubungi admin
              apabila mengalami kendala akun.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
