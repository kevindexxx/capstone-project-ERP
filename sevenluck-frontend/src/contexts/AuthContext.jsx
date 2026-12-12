import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import authService from "@/services/auth.service";
import {
  UNAUTHORIZED_EVENT,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from "@/services/api";
import { normalizeUser } from "@/utils/user";

export const AuthContext = createContext(null);

/**
 * Sumber tunggal untuk sesi autentikasi internal Sevenluck ERP.
 * Harus dirender di dalam <QueryClientProvider> dan <BrowserRouter>.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getAuthToken());
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(getAuthToken()),
  );

  // Verifikasi sesi dari token yang tersimpan saat aplikasi pertama dimuat.
  useEffect(() => {
    let active = true;
    const storedToken = getAuthToken();

    if (!storedToken) {
      setIsInitializing(false);
      return () => {
        active = false;
      };
    }

    setToken(storedToken);

    authService
      .getMe()
      .then((result) => {
        if (!active) return;
        setUser(normalizeUser(result?.data));
        setIsAuthenticated(true);
      })
      .catch(() => {
        if (!active) return;
        clearAuthToken();
        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Interceptor api.js mem-broadcast event ini untuk setiap 401 (kecuali /auth/login).
  useEffect(() => {
    const handleUnauthorized = (event) => {
      event?.preventDefault?.();
      clearAuthToken();
      queryClient.clear();
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
      setIsInitializing(false);
      toast.info("Sesi Anda telah berakhir. Silakan masuk kembali.");
      navigate("/login", {
        replace: true,
        state: { from: location },
      });
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () =>
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [location, navigate, queryClient]);

  const login = useCallback(
    async (credentials) => {
      const result = await authService.login(credentials);
      const payload = result?.data ?? {};
      const nextToken = payload.token;

      if (!nextToken) {
        throw new Error("Respons login tidak memuat token akses.");
      }

      setAuthToken(nextToken);
      queryClient.clear();
      setToken(nextToken);
      setUser(normalizeUser(payload.user));
      setIsAuthenticated(true);
      setIsInitializing(false);

      return result;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // JWT bersifat stateless: sesi lokal tetap dibersihkan walau request gagal.
    } finally {
      clearAuthToken();
      queryClient.clear();
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
      setIsInitializing(false);
      toast.success("Berhasil keluar dari sistem");
      navigate("/login", { replace: true });
    }
  }, [navigate, queryClient]);

  const role = user?.role ?? "admin";
  const isSuperAdmin = user?.role === "superadmin";

  const value = useMemo(
    () => ({
      user,
      token,
      role,
      isSuperAdmin,
      isAuthenticated,
      isInitializing,
      login,
      logout,
    }),
    [
      user,
      token,
      role,
      isSuperAdmin,
      isAuthenticated,
      isInitializing,
      login,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
