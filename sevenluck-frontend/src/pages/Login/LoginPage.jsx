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
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";

// Aset ada di public/assets/login/
const ASSET_BASE = `${import.meta.env.BASE_URL}assets/login`;
const LOGO_SRC = `${ASSET_BASE}/logo-sevenluck-apparel.png`;
const ILLUSTRATION_SRC = `${ASSET_BASE}/login-illustration.png`;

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

/**
 * Logo Sevenluck Apparel. Logonya berisi huruf putih dengan outline & bayangan
 * hitam, jadi harus selalu ditaruh di atas latar terang / biru sedang agar
 * outline-nya tetap terbaca (jangan di atas latar hitam / neutral-950).
 */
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

/**
 * Ornamen dasar halaman: ilustrasi yang menyembul dari balik gelombang biru,
 * lengkap dengan dua lingkaran aksen (pink & kuning). Murni dekoratif.
 */
function BottomArt({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none relative w-full overflow-hidden", className)}
    >
      <span className="absolute bottom-[52%] right-[12%] size-12 rounded-full bg-yellow-400 lg:size-16" />

      <img
        src={ILLUSTRATION_SRC}
        alt=""
        className="absolute bottom-[3%] left-1/2 h-[88%] w-auto max-w-none -translate-x-1/2 select-none mix-blend-multiply"
      />

      {/* gelombang belakang (lebih muda) + depan (utama) */}
      <span className="absolute -bottom-[58%] left-1/2 h-full w-[150%] -translate-x-1/2 rounded-[50%] bg-yellow-400" />
      <span className="absolute -bottom-[78%] left-1/2 h-full w-[160%] -translate-x-1/2 rounded-[50%] bg-neutral-950" />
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
      <section className="relative hidden h-full overflow-hidden bg-yellow-50 p-8 lg:flex lg:flex-col lg:justify-between xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-yellow-200/70"
        />

        <BottomArt className="absolute inset-x-0 bottom-0 h-[clamp(10rem,30vh,20rem)]" />

        <div className="relative z-10">
          <BrandLogo className="h-20 xl:h-24" />
        </div>

        <div className="relative z-10 my-auto max-w-lg pb-[clamp(8rem,24vh,16rem)]">  
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-neutral-900 xl:text-4xl">
            Operasional pesanan yang rapi, dari brief hingga invoice.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            Ruang kerja internal untuk tim Sevenluck Apparel. Fokus pada
            pesanan, pembayaran, dan laporan penjualan tanpa berpindah-pindah
            alat.
          </p>

          <ul className="mt-6 space-y-4">
            {VALUE_POINTS.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-950 bg-yellow-300 text-neutral-950 shadow-[2px_2px_0_0_#0a0a0a]">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-neutral-900">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Panel form — desktop & mobile */}
      <section className="flex h-full min-h-0 flex-col bg-white">
        <header className="flex shrink-0 items-center justify-center px-5 pt-6 lg:hidden">
          <BrandLogo className="h-14 sm:h-16" />
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto overscroll-contain p-6 sm:p-8">
          <div className="my-auto w-full max-w-[26rem]">
            <div className="text-center">
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
                Masuk ke Sevenluck ERP
              </h2>
              <span
                aria-hidden="true"
                className="mx-auto mt-3 block h-1 w-12 rounded-full bg-yellow-400"
              />
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                Gunakan email dan password yang diberikan admin internal.
              </p>
            </div>

            <form
              className="mt-8 space-y-5"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              {loginError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
                >
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="min-w-0 leading-relaxed">{loginError}</p>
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
                      errors.email && "text-rose-400",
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
                      errors.email &&
                        "border-rose-400 focus-visible:border-rose-500",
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
                <div className="flex items-center justify-between gap-3">
                  <Label
                    htmlFor="password"
                    className="text-xs font-semibold uppercase tracking-wider text-neutral-600"
                  >
                    Password
                  </Label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-neutral-600 underline-offset-4 transition-colors hover:text-neutral-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 rounded-sm"
                  >
                    Lupa password?
                  </Link>
                </div>
                <div className="group relative mt-1">
                  <LockKeyhole
                    className={cn(
                      "pointer-events-none absolute left-0 top-1/2 size-5 -translate-y-1/2 text-neutral-400 transition-colors group-focus-within:text-neutral-950",
                      errors.password && "text-rose-400",
                    )}
                    aria-hidden="true"
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    className={cn(
                      "h-12 rounded-none border-0 border-b border-neutral-300 bg-transparent px-0 pl-8 pr-10 text-base shadow-none placeholder:text-neutral-400 focus-visible:border-neutral-950 focus-visible:ring-0",
                      errors.password &&
                        "border-rose-400 focus-visible:border-rose-500",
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
                    className="absolute right-0 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-yellow-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 disabled:opacity-50"
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Tampilkan password"
                    }
                    aria-pressed={showPassword}
                    disabled={isSubmitting}
                  >
                    {showPassword ? (
                      <EyeOff className="size-5" aria-hidden="true" />
                    ) : (
                      <Eye className="size-5" aria-hidden="true" />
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
                className="mt-3 h-12 w-full rounded-xl bg-neutral-950 text-base font-semibold text-white shadow-md shadow-neutral-950/20 transition-colors hover:bg-neutral-800 focus-visible:ring-yellow-300 active:translate-y-px"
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
                    <ArrowRight className="size-4 text-yellow-400" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-8 border-t border-neutral-100 pt-4 text-center text-xs leading-relaxed text-neutral-500">
              Akses khusus staf internal Sevenluck Apparel. Hubungi admin
              apabila mengalami kendala akun.
            </p>
          </div>
        </div>

        {/* Ornamen dasar — hanya di mobile & layar yang cukup tinggi */}
        <div className="shrink-0 lg:hidden">
          <BottomArt className="hidden h-36 sm:h-44 [@media(min-height:800px)]:block" />
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
