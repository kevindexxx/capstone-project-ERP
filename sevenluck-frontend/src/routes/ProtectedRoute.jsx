import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { toast } from "sonner";

import { SessionLoader } from "@/components/shared/SessionLoader";
import { useAuth } from "@/hooks/useAuth";

const RESTRICTED_MESSAGE = "Akses terbatas hanya untuk Superadmin.";

// Guard singkat agar toast tidak muncul ganda akibat StrictMode / beberapa
// render beruntun saat redirect terjadi.
let lastDeniedKey = "";
let lastDeniedAt = 0;

function notifyRestrictedAccess(key) {
  const now = Date.now();
  if (lastDeniedKey === key && now - lastDeniedAt < 1500) return;

  lastDeniedKey = key;
  lastDeniedAt = now;
  toast.info(RESTRICTED_MESSAGE);
}

/**
 * Melindungi seluruh route internal. Sesi diverifikasi lebih dulu agar
 * tidak terjadi flicker redirect saat token masih dicek ke /auth/me.
 *
 * `allowedRoles` bersifat opsional. Jika diisi dan role pengguna tidak
 * termasuk, pengguna diarahkan ke /dashboard dengan satu toast informasi.
 */
export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, isInitializing, role } = useAuth();
  const location = useLocation();

  const hasRoleRestriction =
    Array.isArray(allowedRoles) && allowedRoles.length > 0;
  const isAllowed =
    !hasRoleRestriction || allowedRoles.includes(role);

  useEffect(() => {
    if (isInitializing || !isAuthenticated) return;
    if (!hasRoleRestriction || isAllowed) return;

    notifyRestrictedAccess(`${location.pathname}::${role}`);
  }, [
    hasRoleRestriction,
    isAllowed,
    isAuthenticated,
    isInitializing,
    location.pathname,
    role,
  ]);

  if (isInitializing) {
    return <SessionLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAllowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
