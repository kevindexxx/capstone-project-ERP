import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

const SIDEBAR_COLLAPSED_KEY = "sevenluck_sidebar_collapsed";

function readSidebarCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true";
  } catch {
    return false;
  }
}

/**
 * App shell: sidebar desktop + topbar mobile, konten lewat <Outlet />.
 * Root dikunci setinggi viewport dan <main> menjadi satu-satunya area scroll,
 * sehingga Sidebar/Topbar tetap diam saat konten utama digulir.
 * Sidebar/Topbar memiliki print:hidden agar tidak ikut tercetak pada invoice.
 */
export function MainLayout() {
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(readSidebarCollapsed);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // Abaikan jika localStorage tidak tersedia.
      }
      return next;
    });
  };

  // Kembalikan posisi scroll konten ke atas setiap kali route berubah.
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [pathname]);

  return (
    <div className="fixed inset-0 flex w-full overflow-hidden bg-slate-50/80 print:static print:block print:h-auto print:overflow-visible print:bg-white">
      <Sidebar isCollapsed={isSidebarCollapsed} />
      <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden print:h-auto print:overflow-visible">
        <Topbar
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={toggleSidebar}
        />
        <main
          ref={mainRef}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain print:overflow-visible"
        >
          <div className="mx-auto w-full max-w-[1440px] min-w-0 px-4 py-6 sm:px-6 lg:px-8 print:max-w-none print:bg-white print:p-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
