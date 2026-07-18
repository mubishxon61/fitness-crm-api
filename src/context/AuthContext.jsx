import { createContext, useContext, useState, useCallback } from "react";
import { loginApi, logoutApi } from "../api/auth.js";
import { getToken, setToken } from "../api/client.js";

const AuthContext = createContext(null);
const SESSION_KEY = "pulse_crm_session_v1";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      // Faqat token ham bo'lsa session qayta tiklanadi
      return raw && getToken() ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // loading holati — Login tugmasi uchun
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const login = useCallback(async (phone, password) => {
    setAuthLoading(true);
    setAuthError("");
    try {
      const found = await loginApi(phone, password);
      if (found) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(found));
        setUser(found);
        return found;
      }
      setAuthError("Telefon raqami yoki parol noto'g'ri");
      return null;
    } catch (err) {
      const msg = err?.message || "Server bilan ulanishda xatolik";
      setAuthError(msg);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await logoutApi();
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, authLoading, authError, setAuthError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
