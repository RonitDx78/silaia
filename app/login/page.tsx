"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Scissors, QrCode, Ruler, MessageCircle, Check } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

type Mode = "login" | "register";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [shopName, setShopName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(shopName, name, email, password);
      }
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Brand panel (desktop) */}
      <div className="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white p-12 overflow-hidden">
        <div className="absolute inset-0 motif-jamdani opacity-60" />
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold">Silaia</span>
            <span className="font-bengali text-emerald-200">সিলাইয়া</span>
          </Link>
        </div>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">The complete toolkit<br />for your tailoring shop.</h2>
          <p className="font-bengali text-xl text-emerald-100 mt-3">আপনার দর্জি দোকানের সম্পূর্ণ সমাধান</p>
          <ul className="mt-8 space-y-4">
            {[
              { icon: QrCode, en: "Measurement DNA Cards", bn: "মাপের কার্ড" },
              { icon: Ruler, en: "Live order tracking", bn: "অর্ডার ট্র্যাকিং" },
              { icon: MessageCircle, en: "WhatsApp customer alerts", bn: "হোয়াটসঅ্যাপ নোটিফিকেশন" },
            ].map(({ icon: Icon, en, bn }) => (
              <li key={en} className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </span>
                <span>
                  <span className="block font-semibold">{en}</span>
                  <span className="block font-bengali text-sm text-emerald-200">{bn}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative text-sm text-emerald-200/80">Built for Bangladesh&apos;s tailoring shops 🇧🇩</div>
      </div>

      {/* Form panel */}
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo (mobile) */}
        <div className="text-center mb-8 lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">Silaia</span>
          </Link>
          <p className="font-bengali text-gray-500 text-sm">প্রতিটি সেলাই, ট্র্যাক করা</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8">
          <div className="hidden lg:block mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              {mode === "login" ? "Welcome back" : "Create your shop"}
            </h1>
            <p className="font-bengali text-sm text-gray-500 mt-1">
              {mode === "login" ? "আবার স্বাগতম" : "আপনার দোকান তৈরি করুন"}
            </p>
          </div>
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6">
            {(["login", "register"] as Mode[]).map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(""); }}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all capitalize ${
                  mode === m ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {m === "login" ? "Sign in" : "Create shop"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Shop name</label>
                  <input
                    required value={shopName} onChange={e => setShopName(e.target.value)}
                    placeholder="Dhaka Fashion House"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Your name</label>
                  <input
                    required value={name} onChange={e => setName(e.target.value)}
                    placeholder="Rafiqul Islam"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Email</label>
              <input
                type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Password</label>
              <input
                type="password" required value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-4 py-2.5 rounded-xl">{error}</p>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 transition-colors disabled:opacity-60 shadow-sm shadow-emerald-200"
            >
              {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create my shop"}
            </button>
          </form>

          <div className="mt-6 h-1 rounded-full flag-stripe opacity-80" />
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Built for Bangladeshi tailoring shops 🇧🇩
          <Link href="/" className="block mt-1 text-emerald-500 hover:underline">← Back to home</Link>
        </p>
      </div>
      </div>
    </div>
  );
}
