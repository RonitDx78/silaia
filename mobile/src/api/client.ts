import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_URL = "http://localhost:8001"; // change to production URL after deploy

export type OrderStage = "received"|"cutting"|"stitching"|"finishing"|"trial"|"ready"|"delivered";
export type Priority = "normal"|"urgent"|"vip";

export interface Customer {
  id: string; name: string; phone: string;
  measurements: Record<string, number>;
  notes: string; total_orders: number; total_spent: number; created_at: string;
}

export interface StageEntry { stage: OrderStage; timestamp: string; note: string; }

export interface Order {
  id: string; customer_id: string; customer_name: string; garment_type: string;
  stage: OrderStage; priority: Priority; advance: number; total: number;
  due_date: string; tailor_assigned: string | null;
  stage_history: StageEntry[]; notes: string; created_at: string;
}

export interface FabricItem {
  id: number; name: string; fabric_type: string; color: string; supplier: string;
  cost_per_yard: number; stock_yards: number; low_stock_threshold: number; is_low: boolean;
}

export interface AnalyticsSummary {
  total_revenue: number; total_orders: number; active_orders: number;
  delivered_orders: number; pending_balance: number; overdue_count: number;
  orders_by_stage: Record<string, number>;
  top_customers: { id: string; name: string; total_spent: number; total_orders: number }[];
}

export interface AuthToken { access_token: string; shop_id: string; shop_name: string; user_name: string; }

async function getToken(): Promise<string | null> {
  try { return await AsyncStorage.getItem("silaia_token"); } catch { return null; }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const authApi = {
  register: (body: { shop_name: string; name: string; email: string; password: string }) =>
    request<AuthToken>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (email: string, password: string) =>
    request<AuthToken>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
};

export const customersApi = {
  list: () => request<Customer[]>("/customers"),
  create: (body: Partial<Customer> & { name: string; phone: string }) =>
    request<Customer>("/customers", { method: "POST", body: JSON.stringify(body) }),
};

export const ordersApi = {
  list: () => request<Order[]>("/orders"),
  create: (body: object) => request<Order>("/orders", { method: "POST", body: JSON.stringify(body) }),
  updateStage: (id: string, stage: OrderStage, note?: string) =>
    request<Order>(`/orders/${id}/stage`, { method: "PATCH", body: JSON.stringify({ stage, note }) }),
  trackPublic: (id: string) => request<Order>(`/orders/track/${id}`),
};

export const analyticsApi = {
  summary: () => request<AnalyticsSummary>("/analytics/summary"),
};

export const inventoryApi = {
  list: () => request<FabricItem[]>("/inventory"),
};

export const STAGE_LABELS: Record<OrderStage, string> = {
  received: "Received", cutting: "Cutting", stitching: "Stitching",
  finishing: "Finishing", trial: "Trial", ready: "Ready", delivered: "Delivered",
};
export const STAGE_ORDER: OrderStage[] = ["received","cutting","stitching","finishing","trial","ready","delivered"];
