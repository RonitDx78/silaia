import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from "react-native";
import { useAuth } from "../context/AuthContext";

type Mode = "login" | "register";

export default function LoginScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [shopName, setShopName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  async function handleSubmit() {
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(shopName, name, email, password);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.logoRow}>
          <View style={s.logoBox}><Text style={s.logoIcon}>✂️</Text></View>
          <Text style={s.logoText}>Silaia</Text>
        </View>
        <Text style={s.tagline}>Every stitch. Tracked.</Text>

        <View style={s.tabs}>
          {(["login", "register"] as Mode[]).map(m => (
            <TouchableOpacity key={m} style={[s.tab, mode === m && s.tabActive]} onPress={() => { setMode(m); setError(""); }}>
              <Text style={[s.tabText, mode === m && s.tabTextActive]}>
                {m === "login" ? "Sign in" : "Create shop"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.card}>
          {mode === "register" && (
            <>
              <Text style={s.label}>Shop name</Text>
              <TextInput style={s.input} value={shopName} onChangeText={setShopName} placeholder="Dhaka Fashion House" placeholderTextColor="#9ca3af" />
              <Text style={s.label}>Your name</Text>
              <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Rafiqul Islam" placeholderTextColor="#9ca3af" />
            </>
          )}
          <Text style={s.label}>Email</Text>
          <TextInput style={s.input} value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor="#9ca3af" keyboardType="email-address" autoCapitalize="none" />
          <Text style={s.label}>Password</Text>
          <TextInput style={s.input} value={password} onChangeText={setPassword} placeholder="••••••••" placeholderTextColor="#9ca3af" secureTextEntry />

          {error !== "" && <Text style={s.error}>{error}</Text>}

          <TouchableOpacity style={[s.btn, loading && s.btnDisabled]} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>{mode === "login" ? "Sign in" : "Create my shop"}</Text>}
          </TouchableOpacity>
        </View>

        <Text style={s.footer}>Built for Bangladeshi tailoring shops 🇧🇩</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8faff" },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logoRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  logoBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#4f46e5", alignItems: "center", justifyContent: "center", marginRight: 10 },
  logoIcon: { fontSize: 20 },
  logoText: { fontSize: 28, fontWeight: "800", color: "#111827" },
  tagline: { textAlign: "center", color: "#6b7280", fontSize: 14, marginBottom: 28 },
  tabs: { flexDirection: "row", backgroundColor: "#f3f4f6", borderRadius: 12, padding: 4, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  tabActive: { backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 14, color: "#6b7280", fontWeight: "600" },
  tabTextActive: { color: "#111827" },
  card: { backgroundColor: "#fff", borderRadius: 20, padding: 20, shadowColor: "#000", shadowOpacity: 0.07, shadowRadius: 12, elevation: 4 },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 4, marginTop: 12 },
  input: { backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 14, color: "#111827" },
  error: { backgroundColor: "#fef2f2", color: "#dc2626", fontSize: 13, padding: 12, borderRadius: 10, marginTop: 10 },
  btn: { backgroundColor: "#4f46e5", borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 20 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  footer: { textAlign: "center", color: "#9ca3af", fontSize: 12, marginTop: 24 },
});
