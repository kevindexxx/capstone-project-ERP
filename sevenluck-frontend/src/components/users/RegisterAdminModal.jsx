import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  UserPlus,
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
import { useCreateUser } from "@/hooks/useUsers";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";

const USER_FIELDS = new Set(["name", "email", "password", "role"]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_VALUES = {
  name: "",
  email: "",
  password: "",
  role: "admin",
};

function FieldLabel({ htmlFor, children }) {
  return (
    <Label htmlFor={htmlFor} className="flex-wrap text-xs font-medium">
      <span>{children}</span>
      <span className="text-rose-500" aria-hidden="true">
        *
      </span>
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
    if (USER_FIELDS.has(field) && message) {
      setError(field, { type: "server", message });
      mapped = true;
    }
  });

  const isEmailConflict =
    parsed.status === 409 ||
    /email.*(sudah|terdaftar)|sudah.*terdaftar/i.test(parsed.message ?? "");

  if (isEmailConflict) {
    setError("email", { type: "server", message: parsed.message });
    mapped = true;
  }

  return mapped ? null : parsed;
}

/**
 * Modal registrasi akun staf internal. Hanya dapat dibuka oleh superadmin.
 */
export function RegisterAdminModal({ open, onOpenChange }) {
  const createUser = useCreateUser();
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  const selectedRole = watch("role");

  useEffect(() => {
    if (!open) return;

    reset(DEFAULT_VALUES);
    setServerError(null);
    setShowPassword(false);
  }, [open, reset]);

  const handleOpenChange = (nextOpen) => {
    if (createUser.isPending) return;
    if (!nextOpen) setServerError(null);
    onOpenChange?.(nextOpen);
  };

  const submitForm = handleSubmit((values) => {
    if (createUser.isPending) return;

    setServerError(null);

    createUser.mutate(
      {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      },
      {
        onSuccess: () => {
          onOpenChange?.(false);
        },
        onError: (error) => {
          const unmapped = mapServerError(error, setError);
          setServerError(unmapped);
        },
      },
    );
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        aria-busy={createUser.isPending}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl gap-0 overflow-y-auto rounded-xl border-slate-200/80 bg-card p-0 shadow-lg sm:max-w-xl"
      >
        <DialogHeader className="space-y-2 border-b border-slate-200/70 px-5 py-5 pr-12 text-left sm:px-6">
          <DialogTitle className="flex items-start gap-2.5 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 p-1.5 text-neutral-700">
              <UserPlus className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 break-words">Register Admin Baru</span>
          </DialogTitle>
          <DialogDescription className="text-left text-sm leading-relaxed text-slate-500">
            Daftarkan akun staf internal baru. Akun langsung aktif dan dapat
            masuk menggunakan email serta password yang Anda isi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submitForm} noValidate>
          <div className="space-y-4 px-5 py-5 sm:px-6">
            {serverError && (
              <Alert variant="destructive">
                <AlertTriangle aria-hidden="true" />
                <AlertTitle>Registrasi admin gagal</AlertTitle>
                <AlertDescription className="text-xs text-rose-800">
                  {serverError.message}
                </AlertDescription>
              </Alert>
            )}

            <div className="min-w-0">
              <FieldLabel htmlFor="name">Nama Lengkap</FieldLabel>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Mis. Kevin Pratama"
                className={cn(
                  "mt-2 h-9",
                  errors.name &&
                    "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                )}
                disabled={createUser.isPending}
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name", {
                  required: "Nama lengkap wajib diisi.",
                  minLength: {
                    value: 2,
                    message: "Nama minimal 2 karakter.",
                  },
                  maxLength: {
                    value: 100,
                    message: "Nama maksimal 100 karakter.",
                  },
                  validate: {
                    notBlank: (value) =>
                      (typeof value === "string" && value.trim().length >= 2) ||
                      "Nama minimal 2 karakter.",
                  },
                })}
              />
              <FieldError id="name-error" message={errors.name?.message} />
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="nama@sevenluck.com"
                className={cn(
                  "mt-2 h-9",
                  errors.email &&
                    "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                )}
                disabled={createUser.isPending}
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={errors.email ? "email-error" : undefined}
                {...register("email", {
                  required: "Email wajib diisi.",
                  pattern: {
                    value: EMAIL_PATTERN,
                    message: "Format email tidak valid.",
                  },
                })}
              />
              <FieldError id="email-error" message={errors.email?.message} />
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <div className="relative mt-2">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter"
                  className={cn(
                    "h-9 pr-10",
                    errors.password &&
                      "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                  )}
                  disabled={createUser.isPending}
                  aria-invalid={errors.password ? "true" : undefined}
                  aria-describedby={
                    errors.password ? "password-error" : "password-hint"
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
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-200"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <FieldError
                  id="password-error"
                  message={errors.password?.message}
                />
              ) : (
                <p
                  id="password-hint"
                  className="mt-1.5 text-[11px] leading-relaxed text-slate-500"
                >
                  Gunakan minimal 6 karakter agar akun tetap aman.
                </p>
              )}
            </div>

            <div className="min-w-0">
              <FieldLabel htmlFor="role">Role</FieldLabel>
              <div className="mt-2">
                <Controller
                  control={control}
                  name="role"
                  rules={{ required: "Role wajib dipilih." }}
                  render={({ field }) => (
                    <Select
                      value={field.value || undefined}
                      onValueChange={field.onChange}
                      onOpenChange={(nextOpen) => {
                        if (!nextOpen) field.onBlur();
                      }}
                      disabled={createUser.isPending}
                    >
                      <SelectTrigger
                        id="role"
                        aria-invalid={errors.role ? "true" : undefined}
                        aria-describedby={
                          errors.role ? "role-error" : "role-hint"
                        }
                        className={cn(
                          "h-9",
                          errors.role &&
                            "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
                        )}
                      >
                        <SelectValue placeholder="Pilih role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">
                          Admin (Operasional)
                        </SelectItem>
                        <SelectItem value="superadmin">
                          Superadmin (Akses Penuh)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              {errors.role ? (
                <FieldError id="role-error" message={errors.role?.message} />
              ) : (
                <p
                  id="role-hint"
                  className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500"
                >
                  <ShieldCheck
                    className="mt-0.5 size-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>
                    {selectedRole === "superadmin"
                      ? "Akses penuh, termasuk Sales Analytics dan Manajemen Admin."
                      : "Akses operasional harian: pesanan, pembayaran, dan invoice."}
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
              disabled={createUser.isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={createUser.isPending}
            >
              {createUser.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <UserPlus className="size-4" aria-hidden="true" />
              )}
              Daftarkan Admin
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RegisterAdminModal;
