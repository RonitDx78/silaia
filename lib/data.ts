export type OrderStage =
  | "received"
  | "cutting"
  | "stitching"
  | "finishing"
  | "trial"
  | "ready"
  | "delivered";

export type Priority = "normal" | "urgent" | "vip";

export interface Measurement {
  chest: number;
  waist: number;
  hip: number;
  shoulder: number;
  sleeve: number;
  length: number;
  inseam: number;
  neck: number;
  [key: string]: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  measurements: Partial<Measurement>;
  notes: string;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  garmentType: string;
  stage: OrderStage;
  priority: Priority;
  advance: number;
  total: number;
  dueDate: string;
  createdAt: string;
  tailorAssigned?: string;
  notes?: string;
  stageHistory: { stage: OrderStage; timestamp: string }[];
}

export const STAGE_LABELS: Record<OrderStage, string> = {
  received: "Received",
  cutting: "Cutting",
  stitching: "Stitching",
  finishing: "Finishing",
  trial: "Trial",
  ready: "Ready",
  delivered: "Delivered",
};

export const STAGE_ORDER: OrderStage[] = [
  "received", "cutting", "stitching", "finishing", "trial", "ready", "delivered",
];

/* ── Mock data ── */
export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: "c1", name: "Fatima Begum", phone: "01711-234567",
    measurements: { chest: 36, waist: 30, hip: 38, shoulder: 14, sleeve: 24, length: 42 },
    notes: "Prefers loose fit. Allergic to synthetic fabric.", totalOrders: 8, totalSpent: 12400,
    createdAt: "2024-03-10",
  },
  {
    id: "c2", name: "Nasrin Akter", phone: "01812-345678",
    measurements: { chest: 34, waist: 28, hip: 36, shoulder: 13, sleeve: 22, length: 40 },
    notes: "Regular Eid customer.", totalOrders: 5, totalSpent: 8750,
    createdAt: "2024-01-22",
  },
  {
    id: "c3", name: "Rahela Khanam", phone: "01913-456789",
    measurements: { chest: 38, waist: 32, hip: 40, shoulder: 15, sleeve: 25, length: 44 },
    notes: "Referral from Fatima Begum.", totalOrders: 3, totalSpent: 5200,
    createdAt: "2024-06-15",
  },
  {
    id: "c4", name: "Sumaiya Islam", phone: "01614-567890",
    measurements: { chest: 32, waist: 26, hip: 34, shoulder: 13, sleeve: 21, length: 38 },
    notes: "Student. Usually pays advance only.", totalOrders: 2, totalSpent: 2800,
    createdAt: "2024-09-01",
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: "ORD-001", customerId: "c1", customerName: "Fatima Begum",
    garmentType: "Salwar Kameez", stage: "stitching", priority: "vip",
    advance: 1500, total: 3500, dueDate: "2024-12-10",
    createdAt: "2024-11-28", tailorAssigned: "Master Rahim",
    stageHistory: [
      { stage: "received", timestamp: "2024-11-28T10:00:00" },
      { stage: "cutting", timestamp: "2024-11-29T09:00:00" },
      { stage: "stitching", timestamp: "2024-11-30T11:00:00" },
    ],
  },
  {
    id: "ORD-002", customerId: "c2", customerName: "Nasrin Akter",
    garmentType: "Saree Blouse", stage: "ready", priority: "normal",
    advance: 500, total: 1200, dueDate: "2024-12-05",
    createdAt: "2024-11-25", tailorAssigned: "Master Karim",
    stageHistory: [
      { stage: "received", timestamp: "2024-11-25T10:00:00" },
      { stage: "cutting", timestamp: "2024-11-26T09:00:00" },
      { stage: "stitching", timestamp: "2024-11-27T11:00:00" },
      { stage: "finishing", timestamp: "2024-11-28T14:00:00" },
      { stage: "trial", timestamp: "2024-11-30T10:00:00" },
      { stage: "ready", timestamp: "2024-12-01T12:00:00" },
    ],
  },
  {
    id: "ORD-003", customerId: "c3", customerName: "Rahela Khanam",
    garmentType: "Panjabi (Men)", stage: "cutting", priority: "urgent",
    advance: 800, total: 2200, dueDate: "2024-12-08",
    createdAt: "2024-12-01", tailorAssigned: "Master Rahim",
    stageHistory: [
      { stage: "received", timestamp: "2024-12-01T10:00:00" },
      { stage: "cutting", timestamp: "2024-12-02T09:00:00" },
    ],
  },
  {
    id: "ORD-004", customerId: "c4", customerName: "Sumaiya Islam",
    garmentType: "Frock", stage: "received", priority: "normal",
    advance: 400, total: 900, dueDate: "2024-12-15",
    createdAt: "2024-12-02",
    stageHistory: [
      { stage: "received", timestamp: "2024-12-02T14:00:00" },
    ],
  },
];
