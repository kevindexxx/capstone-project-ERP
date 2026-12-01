import { Outlet } from "react-router-dom";

/**
 * Wrapper sementara untuk route terproteksi.
 * TODO (Fase 1): hubungkan ke AuthContext dan arahkan ke /login bila belum autentikasi.
 */
export function ProtectedRoute() {
  return <Outlet />;
}

export default ProtectedRoute;
