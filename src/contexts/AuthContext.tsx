"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface AdminUser {
  email: string;
  role: "admin";
  name: string;
}

interface AuthContextValue {
  user: AdminUser | null;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "manabie_hub_admin_session_v1";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AdminUser;
        if (parsed?.email && parsed?.role === "admin") {
          setUser(parsed);
        }
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch("/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        return { ok: false, error: data?.error || "Đăng nhập không thành công" };
      }
      const adminUser: AdminUser = {
        email: data.user.email,
        role: "admin",
        name: "Quản trị viên Manabie",
      };
      setUser(adminUser);
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser));
      return { ok: true };
    } catch {
      return { ok: false, error: "Không thể kết nối máy chủ đăng nhập" };
    }
  };

  const logout = () => {
    setUser(null);
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin: Boolean(user), isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
