import { ChevronRight, Menu } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

import { SidebarNav } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { getUserContact, getUserInitials } from "@/utils/user";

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
export function Topbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const crumb = useMemo(
    () => resolveBreadcrumb(location.pathname),
    [location.pathname],
  );
  const displayName = user?.name || "Pengguna Sevenluck";
  const contact = getUserContact(user);
  const initials = getUserInitials(user);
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
    <header className="print:hidden sticky top-0 z-20 flex h-16 w-full max-w-full items-center gap-2 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6">
      <Sheet open={open} onOpenChange={setOpen}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Buka menu navigasi"
          onClick={() => setOpen(true)}
        >
          <Menu className="size-5" />
        </Button>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[280px] max-w-[85vw] border-r border-slate-200/80 bg-white p-0 sm:w-72"
        >
          <SheetTitle className="sr-only">Navigasi utama Sevenluck ERP</SheetTitle>
          <SidebarNav onClose={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1.5 text-sm">
          <li className="hidden shrink-0 text-slate-400 sm:block">
            {crumb.section}
          </li>
          <li className="hidden text-slate-300 sm:block" aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li
            className="min-w-0 truncate font-medium text-slate-700"
            aria-current="page"
          >
            {crumb.label}
          </li>
        </ol>
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        <time
          dateTime={today.dateTime}
          className="hidden text-xs font-medium text-slate-500 md:block"
        >
          {today.label}
        </time>
        <span className="hidden h-6 w-px bg-slate-200 md:block" aria-hidden="true" />

        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-100"
            aria-hidden="true"
          >
            {initials}
          </span>
          <div className="hidden min-w-0 max-w-[12rem] sm:block">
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
    </header>
  );
}

export default Topbar;
