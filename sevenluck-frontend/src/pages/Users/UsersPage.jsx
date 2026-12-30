import { useMemo, useState } from "react";
import {
  KeyRound,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  User,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";

import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { RegisterAdminModal } from "@/components/users/RegisterAdminModal";
import { ResetUserPasswordModal } from "@/components/users/ResetUserPasswordModal";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateUser, useUsersList } from "@/hooks/useUsers";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatDate } from "@/utils/formatters";
import {
  getUserInitials,
  getUserRoleLabel,
} from "@/utils/user";

function RoleBadge({ role }) {
  const isSuperAdmin = role === "superadmin";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
        isSuperAdmin
          ? "border-yellow-300 bg-yellow-200 text-neutral-950"
          : "border-slate-200 bg-slate-100 text-slate-700",
      )}
    >
      {isSuperAdmin && (
        <ShieldCheck className="size-3" aria-hidden="true" />
      )}
      {getUserRoleLabel(role)}
    </span>
  );
}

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

function SelfTag() {
  return (
    <span className="shrink-0 rounded-full bg-neutral-950 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-yellow-300">
      Anda
    </span>
  );
}

function UserActions({ user, isSelf, onRoleChange, onToggleStatus, onResetPassword }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
          aria-label={
            isSelf
              ? "Akun Anda sendiri tidak dapat diubah"
              : `Aksi untuk ${user.name}`
          }
          title={
            isSelf
              ? "Akun Anda sendiri tidak dapat diubah dari halaman ini."
              : undefined
          }
          disabled={isSelf}
        >
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Ubah role</DropdownMenuLabel>
        <DropdownMenuItem
          disabled={isSelf || user.role === "superadmin"}
          onSelect={() => onRoleChange(user, "superadmin")}
        >
          <ShieldCheck aria-hidden="true" />
          Jadikan Superadmin
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={isSelf || user.role === "admin"}
          onSelect={() => onRoleChange(user, "admin")}
        >
          <User aria-hidden="true" />
          Jadikan Admin
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onSelect={() => onResetPassword(user)}>
          <KeyRound aria-hidden="true" />
          Reset Password
        </DropdownMenuItem>

        <DropdownMenuItem
          disabled={isSelf}
          variant={user.is_active ? "destructive" : "default"}
          onSelect={() => onToggleStatus(user)}
        >
          {user.is_active ? (
            <UserX aria-hidden="true" />
          ) : (
            <UserCheck aria-hidden="true" />
          )}
          {user.is_active ? "Nonaktifkan Akun" : "Aktifkan Akun"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserIdentity({ user, isSelf, compact = false }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-yellow-300 font-bold text-neutral-950 ring-2 ring-neutral-950",
          compact ? "size-9 text-[11px]" : "size-10 text-xs",
        )}
        aria-hidden="true"
      >
        {getUserInitials(user)}
      </span>
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1.5">
          <p
            className="min-w-0 truncate text-sm font-semibold text-neutral-900"
            title={user.name}
          >
            {user.name}
          </p>
          {isSelf && <SelfTag />}
        </div>
        <p
          className="truncate text-xs text-neutral-500"
          title={user.email}
        >
          {user.email}
        </p>
      </div>
    </div>
  );
}

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const [registerOpen, setRegisterOpen] = useState(false);
  const [pendingChange, setPendingChange] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);

  const updateUser = useUpdateUser();
  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useUsersList();

  const users = Array.isArray(response?.data) ? response.data : [];

  const isSelf = (target) =>
    currentUser?.id != null &&
    String(currentUser.id) === String(target?.id);

  const handleRoleChange = (target, nextRole) => {
    if (isSelf(target) || target.role === nextRole) return;
    setPendingChange({ type: "role", user: target, nextRole });
  };

  const handleToggleStatus = (target) => {
    if (isSelf(target)) return;
    setPendingChange({
      type: "status",
      user: target,
      nextActive: !target.is_active,
    });
  };

  const handleResetPassword = (target) => {
    setResetTarget(target);
  };

  const handleConfirmChange = () => {
    if (!pendingChange) return;

    const { type, user: target, nextRole, nextActive } = pendingChange;
    const payload = type === "role" ? { role: nextRole } : { is_active: nextActive };

    updateUser.mutate(
      { id: target.id, payload },
      {
        onSuccess: () => setPendingChange(null),
        onError: () => setPendingChange(null),
      },
    );
  };

  const confirmCopy = useMemo(() => {
    if (!pendingChange) return null;

    const { type, user: target, nextRole, nextActive } = pendingChange;

    if (type === "role") {
      const nextLabel = getUserRoleLabel(nextRole);
      return {
        title: "Ubah role admin?",
        description: `Role ${target.name} akan diubah menjadi ${nextLabel}. Perubahan hak akses berlaku pada sesi berikutnya setelah pengguna masuk kembali.`,
        confirmText: "Simpan Role",
        variant: "default",
      };
    }

    return {
      title: nextActive ? "Aktifkan akun?" : "Nonaktifkan akun?",
      description: nextActive
        ? `${target.name} akan dapat kembali masuk ke Sevenluck ERP.`
        : `${target.name} tidak akan dapat masuk ke Sevenluck ERP sampai akun diaktifkan kembali.`,
      confirmText: nextActive ? "Aktifkan" : "Nonaktifkan",
      variant: nextActive ? "default" : "destructive",
    };
  }, [pendingChange]);

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Manajemen Admin"
        description="Daftarkan dan kelola akun staf internal Sevenluck Apparel."
        action={
          <Button
            type="button"
            onClick={() => setRegisterOpen(true)}
            className="w-full sm:w-auto"
          >
            <Plus className="size-4" aria-hidden="true" />
            Tambah Admin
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
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum ada admin terdaftar"
          description="Tambahkan akun staf internal pertama agar tim operasional dapat mulai menggunakan Sevenluck ERP."
          action={
            <Button
              type="button"
              onClick={() => setRegisterOpen(true)}
            >
              <Plus className="size-4" aria-hidden="true" />
              Tambah Admin
            </Button>
          }
        />
      ) : (
        <div
          className={cn("space-y-4 transition-opacity", isFetching && "opacity-70")}
          aria-busy={isFetching}
        >
          {/* Desktop / tablet */}
          <div className="hidden overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm md:block">
            <table className="w-full table-fixed">
              <caption className="sr-only">
                Daftar akun staf internal Sevenluck Apparel
              </caption>
              <thead className="border-b border-neutral-200 bg-neutral-50/80">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  <th scope="col" className="w-[36%] px-3 py-3 font-semibold">
                    Admin
                  </th>
                  <th scope="col" className="w-[16%] px-3 py-3 font-semibold">
                    Role
                  </th>
                  <th scope="col" className="w-[15%] px-3 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="w-[17%] px-3 py-3 font-semibold">
                    Dibuat
                  </th>
                  <th
                    scope="col"
                    className="w-[16%] px-3 py-3 text-right font-semibold"
                  >
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map((item) => {
                  const self = isSelf(item);

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-neutral-50/70"
                    >
                      <td className="px-3 py-3">
                        <UserIdentity user={item} isSelf={self} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <RoleBadge role={item.role} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <StatusBadge active={item.is_active} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-sm text-neutral-600">
                        {formatDate(item.created_at)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <UserActions
                          user={item}
                          isSelf={self}
                          onRoleChange={handleRoleChange}
                          onToggleStatus={handleToggleStatus}
                          onResetPassword={handleResetPassword}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {users.map((item) => {
              const self = isSelf(item);

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <UserIdentity user={item} isSelf={self} compact />
                    </div>
                    <UserActions
                      user={item}
                      isSelf={self}
                      onRoleChange={handleRoleChange}
                      onToggleStatus={handleToggleStatus}
                      onResetPassword={handleResetPassword}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <RoleBadge role={item.role} />
                    <StatusBadge active={item.is_active} />
                  </div>

                  <p className="mt-2.5 text-[11px] text-neutral-500">
                    Dibuat {formatDate(item.created_at)}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      )}

      <RegisterAdminModal
        open={registerOpen}
        onOpenChange={setRegisterOpen}
      />

      <ResetUserPasswordModal
        open={Boolean(resetTarget)}
        onOpenChange={(open) => {
          if (!open) setResetTarget(null);
        }}
        user={resetTarget}
      />

      <ConfirmModal
        open={Boolean(pendingChange)}
        onOpenChange={(open) => {
          if (!open && !updateUser.isPending) setPendingChange(null);
        }}
        title={confirmCopy?.title}
        description={confirmCopy?.description}
        confirmText={confirmCopy?.confirmText}
        variant={confirmCopy?.variant}
        isLoading={updateUser.isPending}
        onConfirm={handleConfirmChange}
      />
    </div>
  );
}

export default UsersPage;
