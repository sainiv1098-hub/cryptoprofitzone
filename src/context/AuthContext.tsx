"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface User {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  role: string;
  balance: string;
  commissionEarned: string;
  blockedDeposit: string;
  wdrHold: string;
  referralCode: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (phone: string, password: string) => Promise<{ success: boolean; message?: string }>;
  signup: (phone: string, password: string, referralCode?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("fp_token");
    if (savedToken) {
      setToken(savedToken);
      fetchUser(savedToken);
    } else {
      setLoading(false);
    }
  }, []);

  async function fetchUser(t: string) {
    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
      } else {
        localStorage.removeItem("fp_token");
        setToken(null);
      }
    } catch {
      localStorage.removeItem("fp_token");
      setToken(null);
    } finally {
      setLoading(false);
    }
  }

  async function refreshUser() {
    if (token) await fetchUser(token);
  }

  async function login(phone: string, password: string) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem("fp_token", data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return { success: data.success, message: data.message };
  }

  async function signup(phone: string, password: string, referralCode?: string) {
    const res = await fetch(`${API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password, referralCode: referralCode || undefined }),
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem("fp_token", data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return { success: data.success, message: data.message };
  }

  function logout() {
    localStorage.removeItem("fp_token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
