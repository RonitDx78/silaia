import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi, type AuthToken } from "../api/client";

interface AuthState {
  token: string | null;
  shopName: string | null;
  userName: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (shopName: string, name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [shopName, setShopName] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem("silaia_token");
      const s = await AsyncStorage.getItem("silaia_shop");
      const u = await AsyncStorage.getItem("silaia_user");
      if (t) { setToken(t); setShopName(s); setUserName(u); }
      setIsLoading(false);
    })();
  }, []);

  async function persist(data: AuthToken) {
    await AsyncStorage.setItem("silaia_token", data.access_token);
    await AsyncStorage.setItem("silaia_shop", data.shop_name);
    await AsyncStorage.setItem("silaia_user", data.user_name);
    setToken(data.access_token);
    setShopName(data.shop_name);
    setUserName(data.user_name);
  }

  async function login(email: string, password: string) {
    const data = await authApi.login(email, password);
    await persist(data);
  }

  async function register(shopName: string, name: string, email: string, password: string) {
    const data = await authApi.register({ shop_name: shopName, name, email, password });
    await persist(data);
  }

  async function logout() {
    await AsyncStorage.multiRemove(["silaia_token", "silaia_shop", "silaia_user"]);
    setToken(null); setShopName(null); setUserName(null);
  }

  return (
    <AuthContext.Provider value={{ token, shopName, userName, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
