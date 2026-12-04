import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl } from "react-native";
import { analyticsApi, type AnalyticsSummary, STAGE_LABELS, STAGE_ORDER } from "../api/client";

export default function AnalyticsScreen() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try { setSummary(await analyticsApi.summary()); } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => { load(); }, []);

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#4f46e5" /></View>;

  if (!summary) return (
    <View style={s.center}><Text style={s.empty}>Could not load analytics</Text></View>
  );

  const maxStageCount = Math.max(...Object.values(summary.orders_by_stage), 1);

  return (
    <ScrollView style={s.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}>
      <View style={s.header}>
        <Text style={s.heading}>Analytics</Text>
        <Text style={s.sub}>Shop performance overview</Text>
      </View>

      {/* Revenue cards */}
      <View style={s.revenueRow}>
        <View style={[s.bigCard, { backgroundColor: "#4f46e5" }]}>
          <Text style={s.bigCardLabel}>Total Revenue</Text>
          <Text style={s.bigCardValue}>৳{summary.total_revenue.toLocaleString()}</Text>
          <Text style={s.bigCardSub}>{summary.total_orders} orders total</Text>
        </View>
        <View style={[s.bigCard, { backgroundColor: "#f59e0b" }]}>
          <Text style={s.bigCardLabel}>Pending Balance</Text>
          <Text style={s.bigCardValue}>৳{summary.pending_balance.toLocaleString()}</Text>
          <Text style={s.bigCardSub}>collect on delivery</Text>
        </View>
      </View>

      <View style={s.row3}>
        <View style={s.mini}><Text style={s.miniVal}>{summary.active_orders}</Text><Text style={s.miniLab}>Active</Text></View>
        <View style={s.mini}><Text style={s.miniVal}>{summary.delivered_orders}</Text><Text style={s.miniLab}>Delivered</Text></View>
        <View style={[s.mini, summary.overdue_count > 0 && { backgroundColor: "#fef2f2" }]}>
          <Text style={[s.miniVal, summary.overdue_count > 0 && { color: "#dc2626" }]}>{summary.overdue_count}</Text>
          <Text style={s.miniLab}>Overdue</Text>
        </View>
      </View>

      {/* Orders by stage bar chart */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Orders by Stage</Text>
        {STAGE_ORDER.map(stage => {
          const count = summary.orders_by_stage[stage] ?? 0;
          const pct = count / maxStageCount;
          return (
            <View key={stage} style={s.barRow}>
              <Text style={s.barLabel}>{STAGE_LABELS[stage]}</Text>
              <View style={s.barTrack}>
                <View style={[s.barFill, { width: `${Math.round(pct * 100)}%` }]} />
              </View>
              <Text style={s.barCount}>{count}</Text>
            </View>
          );
        })}
      </View>

      {/* Top customers */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Top Customers</Text>
        {summary.top_customers.length === 0 && <Text style={s.empty}>No customers yet</Text>}
        {summary.top_customers.map((c, i) => (
          <View key={c.id} style={s.customerRow}>
            <View style={s.rank}><Text style={s.rankText}>{i + 1}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={s.customerName}>{c.name}</Text>
              <Text style={s.customerOrders}>{c.total_orders} orders</Text>
            </View>
            <Text style={s.customerSpent}>৳{c.total_spent.toLocaleString()}</Text>
          </View>
        ))}
      </View>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { backgroundColor: "#4f46e5", paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20 },
  heading: { color: "#fff", fontSize: 26, fontWeight: "800" },
  sub: { color: "#a5b4fc", fontSize: 13, marginTop: 2 },
  revenueRow: { flexDirection: "row", padding: 12, gap: 10 },
  bigCard: { flex: 1, borderRadius: 16, padding: 16 },
  bigCardLabel: { color: "rgba(255,255,255,0.75)", fontSize: 11, fontWeight: "600", textTransform: "uppercase" },
  bigCardValue: { color: "#fff", fontSize: 20, fontWeight: "800", marginVertical: 4 },
  bigCardSub: { color: "rgba(255,255,255,0.6)", fontSize: 11 },
  row3: { flexDirection: "row", paddingHorizontal: 12, gap: 10, marginBottom: 4 },
  mini: { flex: 1, backgroundColor: "#fff", borderRadius: 14, padding: 14, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  miniVal: { fontSize: 22, fontWeight: "800", color: "#111827" },
  miniLab: { fontSize: 11, color: "#6b7280", marginTop: 2, textTransform: "uppercase" },
  section: { backgroundColor: "#fff", margin: 12, borderRadius: 16, padding: 16, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#111827", marginBottom: 14 },
  empty: { color: "#9ca3af", fontSize: 13 },
  barRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  barLabel: { width: 72, fontSize: 12, color: "#374151" },
  barTrack: { flex: 1, height: 8, backgroundColor: "#f3f4f6", borderRadius: 4, marginHorizontal: 10, overflow: "hidden" },
  barFill: { height: "100%", backgroundColor: "#4f46e5", borderRadius: 4 },
  barCount: { width: 24, fontSize: 12, fontWeight: "700", color: "#111827", textAlign: "right" },
  customerRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  rank: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#eef2ff", alignItems: "center", justifyContent: "center", marginRight: 12 },
  rankText: { fontSize: 12, fontWeight: "800", color: "#4f46e5" },
  customerName: { fontSize: 14, fontWeight: "600", color: "#111827" },
  customerOrders: { fontSize: 12, color: "#6b7280", marginTop: 1 },
  customerSpent: { fontSize: 14, fontWeight: "700", color: "#111827" },
});
