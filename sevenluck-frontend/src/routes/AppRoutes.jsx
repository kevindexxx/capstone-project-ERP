import { Navigate, Route, Routes } from "react-router-dom";

import { MainLayout } from "@/components/layout/MainLayout";
import { AnalyticsPage } from "@/pages/Analytics/AnalyticsPage";
import { DashboardPage } from "@/pages/Dashboard/DashboardPage";
import { FinancePage } from "@/pages/Finance/FinancePage";
import { ForgotPasswordPage } from "@/pages/Auth/ForgotPasswordPage";
import { GuidePage } from "@/pages/Guide/GuidePage";
import { InvoicePreviewPage } from "@/pages/Invoices/InvoicePreviewPage";
import { InvoicesPage } from "@/pages/Invoices/InvoicesPage";
import { LoginPage } from "@/pages/Login/LoginPage";
import { MasterDataPage } from "@/pages/MasterData/MasterDataPage";
import { CreateOrderPage } from "@/pages/Orders/CreateOrderPage";
import { EditOrderPage } from "@/pages/Orders/EditOrderPage";
import { OrderDetailPage } from "@/pages/Orders/OrderDetailPage";
import { OrdersPage } from "@/pages/Orders/OrdersPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PaymentsPage } from "@/pages/Payments/PaymentsPage";
import { ResetPasswordPage } from "@/pages/Auth/ResetPasswordPage";
import { UsersPage } from "@/pages/Users/UsersPage";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { PublicOnlyRoute } from "@/routes/PublicOnlyRoute";

export function AppRoutes() {
  return (
    <Routes>
      {/* Route publik: hanya untuk tamu, pengguna yang sudah login diarahkan ke dashboard */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Route terproteksi */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/new" element={<CreateOrderPage />} />
          <Route path="orders/:id/edit" element={<EditOrderPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="invoices/:orderId" element={<InvoicePreviewPage />} />
          <Route path="guide" element={<GuidePage />} />

          {/* Route khusus superadmin */}
          <Route element={<ProtectedRoute allowedRoles={["superadmin"]} />}>
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="master-data" element={<MasterDataPage />} />
            <Route path="users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
