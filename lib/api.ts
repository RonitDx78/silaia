export const STAGE_ORDER = ["received", "cutting", "stitching", "finishing", "trial", "ready", "delivered"] as const;
export const STAGE_LABELS: Record<string, string> = {
  received: "Received", cutting: "Cutting", stitching: "Stitching",
  finishing: "Finishing", trial: "Trial", ready: "Ready", delivered: "Delivered",
};

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("silaia_token");
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Types ─────────────────────────────────────────────────────────────────────

export type OrderStage = "received" | "cutting" | "stitching" | "finishing" | "trial" | "ready" | "delivered";
export type Priority = "normal" | "urgent" | "vip";

export interface Customer {
  id: string; name: string; phone: string;
  measurements: Record<string, number>;
  notes: string; total_orders: number; total_spent: number; created_at: string;
}

export interface CustomerCard {
  id: string; name: string;
  measurements: Record<string, number>;
  notes: string; shop_name: string;
}

export interface Order {
  id: string; customer_id: string; customer_name: string; garment_type: string;
  stage: OrderStage; priority: Priority; advance: number; total: number;
  due_date: string; tailor_assigned: string | null; stage_history: StageEntry[];
  notes: string; created_at: string;
}

export interface StageEntry { stage: OrderStage; timestamp: string; note: string; }

export interface TrackedOrder extends Order { shop_name: string; shop_phone: string | null; }

export interface FabricItem {
  id: number; name: string; fabric_type: string; color: string; supplier: string;
  cost_per_yard: number; stock_yards: number; low_stock_threshold: number; is_low: boolean; created_at: string;
}

export interface AnalyticsSummary {
  total_revenue: number; total_orders: number; active_orders: number;
  delivered_orders: number; pending_balance: number; overdue_count: number;
  orders_by_stage: Record<string, number>;
  top_customers: { id: string; name: string; total_spent: number; total_orders: number }[];
}

export interface AuthToken { access_token: string; shop_id: string; shop_name: string; user_name: string; }

export interface ShopBranch {
  id: string; name: string; phone: string | null; address: string | null;
  is_active: boolean; customer_count: number; order_count: number;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (body: { shop_name: string; name: string; email: string; password: string }) =>
    request<AuthToken>("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (email: string, password: string) =>
    request<AuthToken>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
};

// ── Customers ─────────────────────────────────────────────────────────────────

export const customersApi = {
  list: () => request<Customer[]>("/customers"),

  create: (body: { name: string; phone: string; measurements?: Record<string, number>; notes?: string }) =>
    request<Customer>("/customers", { method: "POST", body: JSON.stringify(body) }),

  update: (id: string, body: Partial<Pick<Customer, "name" | "phone" | "measurements" | "notes">>) =>
    request<Customer>(`/customers/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  cardPublic: (id: string) => request<CustomerCard>(`/customers/card/${id}`),

  delete: (id: string) => request<void>(`/customers/${id}`, { method: "DELETE" }),
};

// ── Orders ────────────────────────────────────────────────────────────────────

export const ordersApi = {
  list: () => request<Order[]>("/orders"),

  create: (body: {
    customer_id: string; garment_type: string; priority?: Priority;
    advance?: number; total: number; due_date: string; tailor_assigned?: string; notes?: string;
  }) => request<Order>("/orders", { method: "POST", body: JSON.stringify(body) }),

  trackPublic: (id: string) => request<TrackedOrder>(`/orders/track/${id}`),

  updateStage: (id: string, stage: OrderStage, note?: string) =>
    request<Order>(`/orders/${id}/stage`, { method: "PATCH", body: JSON.stringify({ stage, note }) }),

  delete: (id: string) => request<void>(`/orders/${id}`, { method: "DELETE" }),
};

// ── Inventory ─────────────────────────────────────────────────────────────────

export const inventoryApi = {
  list: () => request<FabricItem[]>("/inventory"),

  create: (body: { name: string; fabric_type: string; color: string; supplier: string; cost_per_yard: number; stock_yards?: number }) =>
    request<FabricItem>("/inventory", { method: "POST", body: JSON.stringify(body) }),

  updateStock: (id: number, stock_yards: number) =>
    request<FabricItem>(`/inventory/${id}/stock?stock_yards=${stock_yards}`, { method: "PATCH" }),

  delete: (id: number) => request<void>(`/inventory/${id}`, { method: "DELETE" }),
};

// ── Analytics ─────────────────────────────────────────────────────────────────

export const analyticsApi = {
  summary: () => request<AnalyticsSummary>("/analytics/summary"),
};

// ── Shops (multi-store) ─────────────────────────────────────────────────────────

export const shopsApi = {
  list: () => request<ShopBranch[]>("/shops"),

  create: (body: { name: string; phone?: string; address?: string }) =>
    request<ShopBranch>("/shops", { method: "POST", body: JSON.stringify(body) }),

  activate: (id: string) => request<ShopBranch>(`/shops/${id}/activate`, { method: "POST" }),
};
