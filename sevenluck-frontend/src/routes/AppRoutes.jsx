import { Navigate, Route, Routes } from "react-router-dom";

import { MainLayout } from "@/components/layout/MainLayout";
import { AnalyticsPage } from "@/pages/Analytics/AnalyticsPage";
import { DashboardPage } from "@/pages/Dashboard/DashboardPage";
import { GuidePage } from "@/pages/Guide/GuidePage";
import { InvoicePreviewPage } from "@/pages/Invoices/InvoicePreviewPage";
import { InvoicesPage } from "@/pages/Invoices/InvoicesPage";
import { LoginPage } from "@/pages/Login/LoginPage";
import { CreateOrderPage } from "@/pages/Orders/CreateOrderPage";
import { OrderDetailPage } from "@/pages/Orders/OrderDetailPage";
import { OrdersPage } from "@/pages/Orders/OrdersPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PaymentsPage } from "@/pages/Payments/PaymentsPage";
import { ProtectedRoute } from "@/routes/ProtectedRoute";

export function AppRoutes() {
  return (
    <Routes>
      {/* Route publik */}
      <Route path="/login" element={<LoginPage />} />

      {/* Route terproteksi */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/new" element={<CreateOrderPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="invoices/:orderId" element={<InvoicePreviewPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="guide" element={<GuidePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
