import { ChevronRight, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

import { SidebarNav } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import {
  getUserContact,
  getUserInitials,
  getUserRoleLabel,
} from "@/utils/user";

// Logo yang sama dengan halaman login (public/assets/login/).
const LOGO_SRC = `${import.meta.env.BASE_URL}assets/login/logo-sevenluck-apparel.png`;

const ROUTE_CRUMBS = [
  { pattern: /^\/dashboard$/, section: "Overview", label: "Dashboard" },
  { pattern: /^\/orders\/new$/, section: "Operations", label: "Pesanan Baru" },
  { pattern: /^\/orders\/[^/]+\/edit$/, section: "Operations", label: "Edit Pesanan" },
  { pattern: /^\/orders\/[^/]+$/, section: "Operations", label: "Detail Pesanan" },
  { pattern: /^\/orders$/, section: "Operations", label: "Orders" },
  { pattern: /^\/payments$/, section: "Operations", label: "Payments" },
  {
    pattern: /^\/invoices\/[^/]+$/,
    section: "Operations",
    label: "Pratinjau Invoice",
  },
  { pattern: /^\/invoices$/, section: "Operations", label: "Invoices" },
  { pattern: /^\/analytics$/, section: "Analytics", label: "Sales Analytics" },
  {
    pattern: /^\/master-data$/,
    section: "Administration",
    label: "Master Produk",
  },
  {
    pattern: /^\/users$/,
    section: "Administration",
    label: "Manajemen Admin",
  },
  { pattern: /^\/guide$/, section: "Other", label: "User Guide" },
];

function resolveBreadcrumb(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return (
    ROUTE_CRUMBS.find(({ pattern }) => pattern.test(path)) ?? {
      section: "Sevenluck",
      label: "ERP",
    }
  );
}

/**
 * Topbar responsif dengan breadcrumb dinamis dan profil pengguna.
 * < 1024px: hamburger membuka navigasi lewat shadcn Sheet (drawer).
 * Disembunyikan saat cetak sesuai kebutuhan FR-04.
 */
export function Topbar({ isSidebarCollapsed = false, onToggleSidebar }) {
  const [open, setOpen] = useState(false);
  const { user, role, isSuperAdmin } = useAuth();
  const location = useLocation();
  const crumb = useMemo(
    () => resolveBreadcrumb(location.pathname),
    [location.pathname],
  );
  const displayName = user?.name || "Pengguna Sevenluck";
  const contact = getUserContact(user);
  const initials = getUserInitials(user);
  const roleLabel = getUserRoleLabel(role);
  const today = useMemo(() => {
    const date = new Date();
    return {
      label: new Intl.DateTimeFormat("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date),
      dateTime: date.toISOString().slice(0, 10),
    };
  }, []);

  return (
    <header className="shrink-0 h-16 lg:h-20 z-20 bg-white border-b border-neutral-200/70 print:hidden flex w-full max-w-full items-center gap-2 px-4 sm:px-6 lg:px-8">
      <Sheet open={open} onOpenChange={setOpen}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 shrink-0 rounded-full text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 lg:hidden"
          aria-label="Buka menu navigasi"
          onClick={() => setOpen(true)}
        >
          <Menu className="size-5" />
        </Button>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[280px] max-w-[85vw] border-r border-neutral-200/70 bg-white p-0 sm:w-72"
        >
          <SheetTitle className="sr-only">Navigasi utama Sevenluck ERP</SheetTitle>
          <SidebarNav onClose={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Logo — hanya di mobile/tablet (di desktop sudah ada di sidebar) */}
      <img
        src={LOGO_SRC}
        alt="Sevenluck Apparel"
        width={800}
        height={368}
        decoding="async"
        className="h-8 w-auto shrink-0 select-none object-contain sm:h-9 lg:hidden"
      />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="hidden size-9 shrink-0 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 lg:inline-flex"
        onClick={onToggleSidebar}
        aria-label={isSidebarCollapsed ? "Buka sidebar" : "Tutup sidebar"}
        aria-expanded={!isSidebarCollapsed}
        title={isSidebarCollapsed ? "Buka sidebar" : "Tutup sidebar"}
      >
        {isSidebarCollapsed ? (
          <PanelLeftOpen className="size-5" aria-hidden="true" />
        ) : (
          <PanelLeftClose className="size-5" aria-hidden="true" />
        )}
      </Button>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1 pl-1 sm:pl-3 lg:pl-0">
        <ol className="flex min-w-0 items-center gap-1.5 text-sm">
          <li className="hidden shrink-0 text-neutral-400 sm:block">
            {crumb.section}
          </li>
          <li className="hidden text-neutral-300 sm:block" aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li
            className="min-w-0 truncate text-sm font-bold text-neutral-900 sm:text-lg lg:text-xl"
            aria-current="page"
          >
            {crumb.label}
          </li>
        </ol>
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        <time
          dateTime={today.dateTime}
          className="hidden rounded-full bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-600 md:block"
        >
          {today.label}
        </time>

        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-xs font-bold text-neutral-950 ring-2 ring-neutral-950"
            aria-hidden="true"
          >
            {initials}
          </span>
          <div className="hidden min-w-0 max-w-[12rem] sm:block">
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
                    : "bg-slate-200 text-slate-700",
                )}
              >
                {roleLabel}
              </span>
            </div>
            <p className="truncate text-[11px] text-neutral-500" title={contact}>
              {contact}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
