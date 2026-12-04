import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TextInput, RefreshControl, TouchableOpacity, Linking } from "react-native";
import { customersApi, type Customer } from "../api/client";

export default function CustomersScreen() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  async function load() {
    try { setCustomers(await customersApi.list()); } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => { load(); }, []);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#4f46e5" /></View>;

  return (
    <ScrollView style={s.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}>
      <View style={s.header}>
        <Text style={s.heading}>Customers</Text>
        <Text style={s.sub}>{customers.length} customers</Text>
      </View>

      <View style={s.searchBox}>
        <Text style={s.searchIcon}>🔍</Text>
        <TextInput style={s.searchInput} value={search} onChangeText={setSearch} placeholder="Search by name or phone…" placeholderTextColor="#9ca3af" />
      </View>

      {filtered.length === 0 && (
        <View style={s.emptyState}>
          <Text style={s.emptyText}>{customers.length === 0 ? "No customers yet." : "No results."}</Text>
        </View>
      )}

      {filtered.map(c => (
        <View key={c.id} style={s.card}>
          <View style={s.cardTop}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{c.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{c.name}</Text>
              <TouchableOpacity onPress={() => Linking.openURL(`tel:${c.phone}`)}>
                <Text style={s.phone}>📞 {c.phone}</Text>
              </TouchableOpacity>
            </View>
            <View style={s.statsMini}>
              <Text style={s.statsVal}>{c.total_orders}</Text>
              <Text style={s.statsLab}>orders</Text>
            </View>
            <View style={[s.statsMini, { marginLeft: 12 }]}>
              <Text style={s.statsVal}>৳{(c.total_spent / 1000).toFixed(1)}k</Text>
              <Text style={s.statsLab}>spent</Text>
            </View>
          </View>

          {Object.keys(c.measurements).length > 0 && (
            <View style={s.measurements}>
              <Text style={s.measTitle}>📐 Measurements</Text>
              <View style={s.measGrid}>
                {Object.entries(c.measurements).slice(0, 6).map(([k, v]) => (
                  <View key={k} style={s.measItem}>
                    <Text style={s.measVal}>{v}"</Text>
                    <Text style={s.measKey}>{k}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {c.notes !== "" && (
            <Text style={s.notes}>📝 {c.notes}</Text>
          )}
        </View>
      ))}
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
  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", margin: 12, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  searchIcon: { fontSize: 15, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: "#111827" },
  emptyState: { margin: 24, padding: 24, backgroundColor: "#fff", borderRadius: 16, alignItems: "center" },
  emptyText: { color: "#6b7280", fontSize: 14 },
  card: { backgroundColor: "#fff", marginHorizontal: 12, marginBottom: 10, borderRadius: 16, padding: 16, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  cardTop: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#4f46e5", alignItems: "center", justifyContent: "center", marginRight: 12 },
  avatarText: { color: "#fff", fontSize: 18, fontWeight: "800" },
  name: { fontSize: 15, fontWeight: "700", color: "#111827" },
  phone: { fontSize: 13, color: "#4f46e5", marginTop: 2 },
  statsMini: { alignItems: "center" },
  statsVal: { fontSize: 16, fontWeight: "800", color: "#111827" },
  statsLab: { fontSize: 10, color: "#6b7280", textTransform: "uppercase" },
  measurements: { borderTopWidth: 1, borderTopColor: "#f3f4f6", paddingTop: 10 },
  measTitle: { fontSize: 11, color: "#6b7280", fontWeight: "600", textTransform: "uppercase", marginBottom: 8 },
  measGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  measItem: { backgroundColor: "#eef2ff", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, alignItems: "center" },
  measVal: { fontSize: 14, fontWeight: "700", color: "#4f46e5" },
  measKey: { fontSize: 10, color: "#6b7280", textTransform: "capitalize", marginTop: 1 },
  notes: { fontSize: 12, color: "#6b7280", backgroundColor: "#fffbeb", padding: 10, borderRadius: 10, marginTop: 10 },
});
