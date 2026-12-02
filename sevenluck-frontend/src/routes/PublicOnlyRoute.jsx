import { Navigate, Outlet } from "react-router-dom";

import { SessionLoader } from "@/components/shared/SessionLoader";
import { useAuth } from "@/hooks/useAuth";

/**
 * Halaman publik yang hanya boleh diakses tamu, misalnya /login.
 */
export function PublicOnlyRoute() {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <SessionLoader label="Memeriksa sesi masuk..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default PublicOnlyRoute;
