import { Navigate, Outlet, useLocation } from "react-router-dom";

import { SessionLoader } from "@/components/shared/SessionLoader";
import { useAuth } from "@/hooks/useAuth";

/**
 * Melindungi seluruh route internal. Sesi diverifikasi lebih dulu agar
 * tidak terjadi flicker redirect saat token masih dicek ke /auth/me.
 */
export function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <SessionLoader />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate to="/login" state={{ from: location }} replace />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
