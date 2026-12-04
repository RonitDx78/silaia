import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl } from "react-native";
import { analyticsApi, ordersApi, type AnalyticsSummary, type Order, STAGE_LABELS } from "../api/client";
import { useAuth } from "../context/AuthContext";

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <View style={[s.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statSub}>{sub}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { shopName } = useAuth();

  async function load() {
    try {
      const [s, orders] = await Promise.all([analyticsApi.summary(), ordersApi.list()]);
      setSummary(s);
      setRecentOrders([...orders].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5));
    } catch { /* handled silently — user sees empty state */ }
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => { load(); }, []);

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#4f46e5" /></View>;

  return (
    <ScrollView style={s.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}>
      <View style={s.header}>
        <Text style={s.shopName}>{shopName ?? "My Shop"}</Text>
        <Text style={s.heading}>Dashboard</Text>
      </View>

      {summary && (
        <>
          {summary.overdue_count > 0 && (
            <View style={s.alert}>
              <Text style={s.alertText}>⚠️ {summary.overdue_count} order{summary.overdue_count > 1 ? "s are" : " is"} overdue!</Text>
            </View>
          )}

          <View style={s.statsGrid}>
            <StatCard label="Active Orders" value={String(summary.active_orders)} sub="in progress" color="#4f46e5" />
            <StatCard label="Ready to Pick" value={String(summary.orders_by_stage["ready"] ?? 0)} sub="notify customer" color="#10b981" />
            <StatCard label="Balance Due" value={`৳${summary.pending_balance.toLocaleString()}`} sub="collect on delivery" color="#f59e0b" />
            <StatCard label="Total Revenue" value={`৳${summary.total_revenue.toLocaleString()}`} sub={`${summary.total_orders} orders`} color="#8b5cf6" />
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Recent Orders</Text>
            {recentOrders.length === 0 && <Text style={s.empty}>No orders yet</Text>}
            {recentOrders.map(order => (
              <View key={order.id} style={s.orderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.orderName}>{order.customer_name}</Text>
                  <Text style={s.orderSub}>{order.garment_type} · {STAGE_LABELS[order.stage]}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={s.orderTotal}>৳{order.total.toLocaleString()}</Text>
                  <Text style={s.orderId}>{order.id}</Text>
                </View>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { backgroundColor: "#4f46e5", paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20 },
  shopName: { color: "#a5b4fc", fontSize: 13, fontWeight: "600", marginBottom: 2 },
  heading: { color: "#fff", fontSize: 26, fontWeight: "800" },
  alert: { backgroundColor: "#fef2f2", borderLeftWidth: 4, borderLeftColor: "#ef4444", margin: 16, padding: 12, borderRadius: 10 },
  alertText: { color: "#dc2626", fontWeight: "600", fontSize: 14 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", padding: 8 },
  statCard: { width: "47%", backgroundColor: "#fff", margin: "1.5%", borderRadius: 14, padding: 14, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  statLabel: { fontSize: 11, color: "#6b7280", fontWeight: "600", textTransform: "uppercase", marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: "800", color: "#111827" },
  statSub: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
  section: { backgroundColor: "#fff", margin: 16, borderRadius: 16, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#111827", marginBottom: 12 },
  empty: { color: "#9ca3af", fontSize: 13, textAlign: "center", paddingVertical: 12 },
  orderRow: { flexDirection: "row", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  orderName: { fontSize: 14, fontWeight: "600", color: "#111827" },
  orderSub: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  orderTotal: { fontSize: 14, fontWeight: "700", color: "#111827" },
  orderId: { fontSize: 11, color: "#4f46e5", fontFamily: "monospace", marginTop: 2 },
});
