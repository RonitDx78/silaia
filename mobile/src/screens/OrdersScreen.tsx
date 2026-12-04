import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl, Alert, Clipboard } from "react-native";
import { ordersApi, customersApi, type Order, type Customer, STAGE_LABELS, STAGE_ORDER } from "../api/client";

const STAGE_COLORS: Record<string, string> = {
  received: "#6b7280", cutting: "#3b82f6", stitching: "#f59e0b",
  finishing: "#8b5cf6", trial: "#06b6d4", ready: "#10b981", delivered: "#9ca3af",
};

function StagePill({ stage }: { stage: string }) {
  return (
    <View style={[s.pill, { backgroundColor: STAGE_COLORS[stage] + "22", borderColor: STAGE_COLORS[stage] + "44" }]}>
      <Text style={[s.pillText, { color: STAGE_COLORS[stage] }]}>{STAGE_LABELS[stage as keyof typeof STAGE_LABELS]}</Text>
    </View>
  );
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const now = new Date();

  async function load() {
    try {
      const [o, c] = await Promise.all([ordersApi.list(), customersApi.list()]);
      setOrders(o);
      setCustomers(c);
    } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => { load(); }, []);

  async function advanceStage(order: Order) {
    const idx = STAGE_ORDER.indexOf(order.stage);
    if (idx >= STAGE_ORDER.length - 1) return;
    const next = STAGE_ORDER[idx + 1];
    try {
      const updated = await ordersApi.updateStage(order.id, next);
      setOrders(prev => prev.map(o => o.id === order.id ? updated : o));
    } catch (err: unknown) {
      Alert.alert("Error", err instanceof Error ? err.message : "Failed to update stage");
    }
  }

  function copyTrackLink(orderId: string) {
    Clipboard.setString(`https://silaia.app/track/${orderId}`);
    Alert.alert("Copied!", "Tracking link copied to clipboard.");
  }

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#4f46e5" /></View>;

  const active = orders.filter(o => o.stage !== "delivered");
  const delivered = orders.filter(o => o.stage === "delivered");

  return (
    <ScrollView style={s.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}>
      <View style={s.header}>
        <Text style={s.heading}>Orders</Text>
        <Text style={s.sub}>{active.length} active · {delivered.length} delivered</Text>
      </View>

      {orders.length === 0 && (
        <View style={s.emptyState}>
          <Text style={s.emptyText}>No orders yet. Add your first order from the web app.</Text>
        </View>
      )}

      {orders.map(order => {
        const isOverdue = order.stage !== "delivered" && new Date(order.due_date) < now;
        const balance = order.total - order.advance;
        return (
          <View key={order.id} style={[s.card, isOverdue && s.cardOverdue]}>
            <View style={s.cardTop}>
              <View style={{ flex: 1 }}>
                <View style={s.cardTitleRow}>
                  <Text style={s.cardId}>{order.id}</Text>
                  <StagePill stage={order.stage} />
                  {order.priority !== "normal" && (
                    <View style={[s.pill, { backgroundColor: order.priority === "vip" ? "#fef3c7" : "#fce7f3", borderColor: "#fde68a" }]}>
                      <Text style={{ fontSize: 10, color: "#92400e", fontWeight: "700" }}>{order.priority.toUpperCase()}</Text>
                    </View>
                  )}
                  {isOverdue && <Text style={s.overdueBadge}>OVERDUE</Text>}
                </View>
                <Text style={s.cardName}>{order.customer_name}</Text>
                <Text style={s.cardSub}>{order.garment_type}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={s.total}>৳{order.total.toLocaleString()}</Text>
                <Text style={s.balance}>Due: ৳{balance.toLocaleString()}</Text>
              </View>
            </View>

            {/* Progress bar */}
            <View style={s.progressRow}>
              {STAGE_ORDER.slice(0, -1).map((st, i) => {
                const idx = STAGE_ORDER.indexOf(order.stage);
                return <View key={st} style={[s.progressSegment, i <= idx ? s.progressFilled : s.progressEmpty]} />;
              })}
            </View>

            <View style={s.cardFooter}>
              <Text style={[s.dueDate, isOverdue && { color: "#dc2626" }]}>
                Due: {new Date(order.due_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
              </Text>
              <View style={s.actionRow}>
                <TouchableOpacity style={s.linkBtn} onPress={() => copyTrackLink(order.id)}>
                  <Text style={s.linkBtnText}>📋 Track Link</Text>
                </TouchableOpacity>
                {order.stage !== "delivered" && (
                  <TouchableOpacity style={s.advanceBtn} onPress={() => advanceStage(order)}>
                    <Text style={s.advanceBtnText}>Next Stage →</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { backgroundColor: "#4f46e5", paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20 },
  heading: { color: "#fff", fontSize: 26, fontWeight: "800" },
  sub: { color: "#a5b4fc", fontSize: 13, marginTop: 2 },
  emptyState: { margin: 24, padding: 24, backgroundColor: "#fff", borderRadius: 16, alignItems: "center" },
  emptyText: { color: "#6b7280", textAlign: "center", fontSize: 14 },
  card: { backgroundColor: "#fff", margin: 12, marginBottom: 0, borderRadius: 16, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardOverdue: { borderLeftWidth: 4, borderLeftColor: "#ef4444" },
  cardTop: { flexDirection: "row", marginBottom: 10 },
  cardTitleRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6, marginBottom: 4 },
  cardId: { fontSize: 11, fontFamily: "monospace", color: "#4f46e5", fontWeight: "700" },
  cardName: { fontSize: 15, fontWeight: "700", color: "#111827" },
  cardSub: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  total: { fontSize: 16, fontWeight: "800", color: "#111827" },
  balance: { fontSize: 11, color: "#6b7280", marginTop: 2 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  pillText: { fontSize: 10, fontWeight: "700" },
  overdueBadge: { fontSize: 10, fontWeight: "800", color: "#dc2626", backgroundColor: "#fef2f2", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  progressRow: { flexDirection: "row", gap: 2, marginBottom: 12 },
  progressSegment: { flex: 1, height: 4, borderRadius: 2 },
  progressFilled: { backgroundColor: "#4f46e5" },
  progressEmpty: { backgroundColor: "#e5e7eb" },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  dueDate: { fontSize: 12, color: "#6b7280" },
  actionRow: { flexDirection: "row", gap: 8 },
  linkBtn: { backgroundColor: "#f3f4f6", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  linkBtnText: { fontSize: 12, color: "#374151", fontWeight: "600" },
  advanceBtn: { backgroundColor: "#eef2ff", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  advanceBtnText: { fontSize: 12, color: "#4f46e5", fontWeight: "700" },
});
