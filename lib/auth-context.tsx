"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authApi, type AuthToken } from "./api";

interface AuthState {
  token: string | null;
  shopName: string | null;
  userName: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (shopName: string, name: string, email: string, password: string) => Promise<void>;
  setActiveShop: (shopName: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [shopName, setShopName] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("silaia_token");
    const shop = localStorage.getItem("silaia_shop");
    const user = localStorage.getItem("silaia_user");
    if (stored) { setToken(stored); setShopName(shop); setUserName(user); }
    setIsLoading(false);
  }, []);

  function persist(data: AuthToken) {
    localStorage.setItem("silaia_token", data.access_token);
    localStorage.setItem("silaia_shop", data.shop_name);
    localStorage.setItem("silaia_user", data.user_name);
    setToken(data.access_token);
    setShopName(data.shop_name);
    setUserName(data.user_name);
  }

  async function login(email: string, password: string) {
    const data = await authApi.login(email, password);
    persist(data);
  }

  async function register(shopName: string, name: string, email: string, password: string) {
    const data = await authApi.register({ shop_name: shopName, name, email, password });
    persist(data);
  }

  function setActiveShop(name: string) {
    localStorage.setItem("silaia_shop", name);
    setShopName(name);
  }

  function logout() {
    localStorage.removeItem("silaia_token");
    localStorage.removeItem("silaia_shop");
    localStorage.removeItem("silaia_user");
    setToken(null); setShopName(null); setUserName(null);
  }

  return (
    <AuthContext.Provider value={{ token, shopName, userName, isLoading, login, register, setActiveShop, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
