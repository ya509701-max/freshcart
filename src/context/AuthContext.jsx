import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { TOKEN_KEY, USER_KEY, UNAUTHORIZED_EVENT } from "../services/api";
import * as authService from "../services/authService";
import { decodeToken, isTokenExpired } from "../utils/jwt";

const AuthContext = createContext(null);

const readStoredToken = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && !isTokenExpired(token)) return token;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  return null;
};

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(() => (readStoredToken() ? readStoredUser() : null));

  // The signin response has no user id, so it is read from the token (same value verifyToken returns).
  const userId = useMemo(() => (token ? decodeToken(token)?.id ?? null : null), [token]);

  const login = useCallback((newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    if (newUser) localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    if (newUser) setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...(prev || {}), ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  // Verify the stored token once when the app starts.
  useEffect(() => {
    if (!token) return;
    authService.verifyToken().catch((err) => {
      const status = err.response?.status;
      if (status === 401 || status === 403 || status === 400) {
        logout();
        toast.error("Your session has expired. Please log in again.");
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Log out automatically if any API call reports an invalid token.
  useEffect(() => {
    const onUnauthorized = () => {
      logout();
      toast.error("Your session has expired. Please log in again.");
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [logout]);

  const value = useMemo(
    () => ({ token, user, userId, isAuthenticated: Boolean(token), login, logout, updateUser }),
    [token, user, userId, login, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
