import {
  BarChart3,
  BookOpen,
  Boxes,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import {
  getUserContact,
  getUserInitials,
  getUserRoleLabel,
} from "@/utils/user";

// Logo yang sama dengan halaman login (public/assets/login/).
const LOGO_SRC = `${import.meta.env.BASE_URL}assets/login/logo-sevenluck-apparel.png`;

/**
 * Struktur navigasi resmi Sevenluck ERP.
 * Dilarang menambah menu "Customer Management" terpisah.
 * `roles` opsional: menu hanya tampil untuk role yang tercantum.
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
      {
        label: "Sales Analytics",
        to: "/analytics",
        icon: BarChart3,
        roles: ["superadmin"],
      },
      {
        label: "Keuangan & Kas",
        to: "/finance",
        icon: Wallet,
        roles: ["superadmin"],
      },
    ],
  },
  {
    label: "ADMINISTRATION",
    roles: ["superadmin"],
    items: [
      {
        label: "Master Produk",
        to: "/master-data",
        icon: Boxes,
        roles: ["superadmin"],
      },
      {
        label: "Manajemen Admin",
        to: "/users",
        icon: Users,
        roles: ["superadmin"],
      },
    ],
  },
  {
    label: "OTHER",
    items: [{ label: "Panduan", to: "/guide", icon: BookOpen }],
  },
];

function canSee(allowedRoles, isSuperAdmin, role) {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) return true;
  return allowedRoles.includes(isSuperAdmin ? "superadmin" : role);
}


/**
 * Logo Sevenluck Apparel (huruf putih + outline hitam). Selalu taruh di atas
 * latar terang agar outline-nya terbaca.
 */
function BrandLogo({ className }) {
  return (
    <img
      src={LOGO_SRC}
      alt="Sevenluck Apparel"
      width={800}
      height={368}
      decoding="async"
      className={cn("w-auto shrink-0 select-none object-contain", className)}
    />
  );
}

function NavItem({ to, label, icon: Icon, onNavigate, collapsed = false }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          "group relative flex min-w-0 items-center py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900",
          collapsed ? "justify-center px-0" : "gap-4 pl-7 pr-5",
          isActive
            ? "bg-yellow-50 font-bold text-neutral-950"
            : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1.5 rounded-r-full bg-yellow-400"
            />
          )}
          <Icon
            className={cn(
              "size-5 shrink-0 transition-colors",
              isActive
                ? "text-neutral-950"
                : "text-neutral-400 group-hover:text-neutral-700",
            )}
            aria-hidden="true"
          />
          {!collapsed && <span className="min-w-0 truncate">{label}</span>}
        </>
      )}
    </NavLink>
  );
}

/**
 * Konten navigasi yang dipakai sidebar desktop maupun Sheet mobile.
 */
export function SidebarNav({ onClose, className, collapsed = false }) {
  const { user, role, isSuperAdmin, logout } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const displayName = user?.name || "Pengguna Sevenluck";
  const contact = getUserContact(user);
  const initials = getUserInitials(user);
  const roleLabel = getUserRoleLabel(role);
  const userTitle = `${displayName} (${roleLabel})`;

  const visibleGroups = navGroups
    .filter((group) => canSee(group.roles, isSuperAdmin, role))
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        canSee(item.roles, isSuperAdmin, role),
      ),
    }))
    .filter((group) => group.items.length > 0);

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
      <div
        className={cn(
          "flex h-16 shrink-0 items-center lg:h-20",
          collapsed ? "justify-center px-2" : "gap-2.5 px-5 lg:px-7",
        )}
      >
        <div
          className={cn(
            "flex min-w-0 items-center",
            collapsed ? "justify-center" : "flex-1 gap-2.5",
          )}
        >
          <BrandLogo className={cn("shrink-0", collapsed ? "h-9 lg:h-10" : "h-10 lg:h-12")} />
          {!collapsed && (
            <span className="rounded-md bg-yellow-300 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-neutral-950">
              ERP
            </span>
          )}
        </div>
        {onClose && !collapsed && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-9 shrink-0 rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X className="size-4" />
          </Button>
        )}
      </div>

      <nav
        aria-label="Navigasi utama"
        className={cn(
          "scrollbar-thin min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain py-3",
          collapsed && "px-2",
        )}
      >
        {visibleGroups.map((group, index) => (
          <div
            key={group.label}
            className={cn(
              "last:mb-0",
              collapsed ? "mb-2" : "mb-6",
              collapsed && index > 0 && "border-t border-neutral-200/80 pt-2",
            )}
          >
            {!collapsed ? (
              <p className="mb-2 px-7 text-[11px] font-bold uppercase tracking-wider text-neutral-400 whitespace-nowrap">
                {group.label}
              </p>
            ) : (
              <span className="sr-only">{group.label}</span>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavItem {...item} onNavigate={handleNavigate} collapsed={collapsed} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn("shrink-0", collapsed ? "p-2" : "p-4")}>
        <div
          className={cn(
            "rounded-2xl bg-neutral-100",
            collapsed ? "flex justify-center p-2" : "p-3",
          )}
          title={collapsed ? userTitle : undefined}
        >
          <div className={cn("flex min-w-0 items-center", collapsed ? "justify-center" : "gap-3")}>
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-xs font-bold text-neutral-950 ring-2 ring-neutral-950"
              aria-hidden="true"
              title={userTitle}
            >
              {initials}
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <div className="flex min-w-0 items-center gap-1.5">
                  <p
                    className="min-w-0 truncate text-xs font-bold text-neutral-900"
                    title={displayName}
                  >
                    {displayName}
                  </p>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide",
                      isSuperAdmin
                        ? "bg-neutral-950 text-yellow-300"
                        : "bg-neutral-200 text-neutral-700",
                    )}
                  >
                    {roleLabel}
                  </span>
                </div>
                <p className="truncate text-[11px] text-neutral-500" title={contact}>
                  {contact}
                </p>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          title="Logout"
          aria-label="Logout"
          className={cn(
            "mt-2 flex w-full min-w-0 items-center rounded-xl py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900",
            collapsed ? "justify-center px-0" : "gap-3 px-3",
          )}
        >
          <LogOut className="size-4 shrink-0 text-neutral-400" aria-hidden="true" />
          {!collapsed && <span className="min-w-0 truncate">Logout</span>}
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
export function Sidebar({ isCollapsed = false }) {
  return (
    <aside
      className={cn(
        "hidden lg:flex lg:flex-col shrink-0 h-full overflow-hidden bg-white border-r border-neutral-200/70 print:hidden transition-[width] duration-200 ease-in-out",
        isCollapsed ? "w-[72px]" : "w-64",
      )}
    >
      <SidebarNav collapsed={isCollapsed} />
    </aside>
  );
}

export default Sidebar;
