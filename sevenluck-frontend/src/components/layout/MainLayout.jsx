import { Outlet } from "react-router-dom";

import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

/**
 * App shell: sidebar desktop + topbar mobile, konten lewat <Outlet />.
 * Sidebar/Topbar memiliki print:hidden agar tidak ikut tercetak pada invoice.
 */
export function MainLayout() {
  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-slate-50/80">
      <Sidebar />
      <div className="flex w-full min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="mx-auto w-full max-w-[1440px] min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 print:max-w-none print:bg-white print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
