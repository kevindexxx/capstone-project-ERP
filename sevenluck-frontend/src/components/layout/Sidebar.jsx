import {
  BarChart3,
  BookOpen,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import { getUserContact, getUserInitials } from "@/utils/user";

/**
 * Struktur navigasi resmi Sevenluck ERP.
 * Dilarang menambah menu "Customer Management" terpisah.
 */
export const navGroups = [
  {
    label: "OVERVIEW",
    items: [{ label: "Dashboard", to: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "OPERATIONS",
    items: [
      { label: "Orders", to: "/orders", icon: ShoppingCart },
      { label: "Payments", to: "/payments", icon: CreditCard },
      { label: "Invoices", to: "/invoices", icon: FileText },
    ],
  },
  {
    label: "ANALYTICS",
    items: [
      { label: "Sales Analytics", to: "/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "OTHER",
    items: [{ label: "User Guide", to: "/guide", icon: BookOpen }],
  },
];

function BrandMark() {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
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

function NavItem({ to, label, icon: Icon, onNavigate }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex min-w-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-indigo-50/80 font-semibold text-indigo-700"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-indigo-600"
            />
          )}
          <Icon
            className={cn(
              "size-4 shrink-0 transition-colors",
              isActive
                ? "text-indigo-600"
                : "text-slate-400 group-hover:text-slate-600",
            )}
            aria-hidden="true"
          />
          <span className="min-w-0 truncate">{label}</span>
        </>
      )}
    </NavLink>
  );
}

/**
 * Konten navigasi yang dipakai sidebar desktop maupun Sheet mobile.
 */
export function SidebarNav({ onClose, className }) {
  const { user, logout } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const displayName = user?.name || "Pengguna Sevenluck";
  const contact = getUserContact(user);
  const initials = getUserInitials(user);

  const handleNavigate = () => onClose?.();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      setConfirmOpen(false);
      onClose?.();
    }
  };

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full flex-col overflow-hidden bg-white",
        className,
      )}
    >
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-slate-200/80 px-4">
        <BrandMark />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold tracking-tight text-slate-900">
            Sevenluck
          </p>
          <p className="truncate text-[11px] leading-tight text-slate-400">
            Apparel ERP
          </p>
        </div>
        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X className="size-4" />
          </Button>
        )}
      </div>

      <nav
        aria-label="Navigasi utama"
        className="scrollbar-thin min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4"
      >
        {navGroups.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavItem {...item} onNavigate={handleNavigate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-slate-200/80 p-3">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-100"
              aria-hidden="true"
            >
              {initials}
            </span>
            <div className="min-w-0">
              <p
                className="truncate text-xs font-semibold text-slate-800"
                title={displayName}
              >
                {displayName}
              </p>
              <p className="truncate text-[11px] text-slate-500" title={contact}>
                {contact}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="mt-2 flex w-full min-w-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="min-w-0 truncate">Logout</span>
        </button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!isLoggingOut) setConfirmOpen(open);
        }}
        title="Keluar dari Sevenluck ERP?"
        description="Sesi Anda akan berakhir dan Anda perlu masuk kembali untuk melanjutkan."
        confirmText="Keluar"
        cancelText="Batal"
        variant="destructive"
        isLoading={isLoggingOut}
        onConfirm={handleLogout}
      />
    </div>
  );
}

/**
 * Sidebar permanen untuk desktop (>= 1024px).
 * Tinggi penuh di dalam app shell; brand header, area menu, dan footer memiliki
 * perilaku scroll terpisah. Disembunyikan saat cetak sesuai kebutuhan FR-04.
 */
export function Sidebar() {
  return (
    <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 h-full overflow-hidden bg-white border-r border-slate-200/80 print:hidden">
      <SidebarNav />
    </aside>
  );
}

export default Sidebar;
