"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  Scissors, Ruler, QrCode, Package, BarChart3, Zap,
  MessageCircle, ArrowRight, Check, Loader2,
  Store, ShieldCheck, Smartphone, Languages,
} from "lucide-react";

const TRUST = [
  { icon: ShieldCheck, title: "Your data stays yours", bn: "আপনার তথ্য সুরক্ষিত", desc: "Every shop's customers, orders and measurements are private to that shop. We never sell your data." },
  { icon: Smartphone, title: "Works on any phone", bn: "যেকোনো ফোনে চলে", desc: "No app to install, no expensive hardware. Open it in any browser on the phone you already own." },
  { icon: Languages, title: "Bangla & English", bn: "বাংলা ও ইংরেজি", desc: "Built bilingual from day one, so everyone in your shop can use it comfortably." },
  { icon: Zap, title: "Free to get started", bn: "শুরু বিনামূল্যে", desc: "Set up your shop and run real orders without paying a taka. No credit card needed." },
];

const FAQ = [
  { q: "Can I manage more than one shop?", bn: "একাধিক দোকান চালানো যাবে?", a: "Yes. One login can run many branches. Switch between them from the sidebar — each branch keeps its own customers, orders and stock, completely separate." },
  { q: "Can my customers track their own order?", bn: "গ্রাহক কি নিজে অর্ডার দেখতে পারবে?", a: "Yes. Every order has a tracking link you can share. Your customer opens it and watches their garment move from cutting to ready — no phone calls needed." },
  { q: "Is my shop's data safe?", bn: "আমার তথ্য কি নিরাপদ?", a: "Each shop's data is private and separated by login. Only you and your staff can see your customers and orders." },
  { q: "Do I need to pay to start?", bn: "শুরু করতে কি টাকা লাগবে?", a: "No. You can create your shop and run real orders for free. No credit card, no setup fee." },
];

const STAGES = [
  { en: "Received", bn: "গৃহীত" },
  { en: "Cutting", bn: "কাটিং" },
  { en: "Stitching", bn: "সেলাই" },
  { en: "Finishing", bn: "ফিনিশিং" },
  { en: "Trial", bn: "ট্রায়াল" },
  { en: "Ready", bn: "প্রস্তুত" },
  { en: "Delivered", bn: "ডেলিভারি" },
];

const FEATURES = [
  { icon: QrCode, title: "Measurement DNA Card", bn: "মাপের DNA কার্ড", desc: "Print a QR card with every customer's measurements. They scan it at any branch for a perfect fit." },
  { icon: Ruler, title: "Order Tracking", bn: "অর্ডার ট্র্যাকিং", desc: "A live link customers open to watch their garment move from cutting to ready — no more phone calls." },
  { icon: Package, title: "Fabric Inventory", bn: "কাপড়ের স্টক", desc: "Track every thaan and yard. Get a low-stock alert before you run out mid-order." },
  { icon: MessageCircle, title: "WhatsApp Alerts", bn: "হোয়াটসঅ্যাপ নোটিফিকেশন", desc: "One tap sends a ready-made Bangla message to your customer when their order is ready." },
  { icon: BarChart3, title: "Sales Analytics", bn: "বিক্রির হিসাব", desc: "See revenue, pending balance and your best customers at a glance, every day." },
  { icon: Zap, title: "Eid Rush Mode", bn: "ঈদ রাশ মোড", desc: "Built for the season that matters most — manage the Eid surge without losing an order." },
];

export default function Home() {
  const { token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && token) router.replace("/dashboard");
  }, [token, isLoading, router]);

  if (isLoading || token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">Silaia</span>
            <span className="font-bengali text-sm text-gray-400 hidden sm:inline">সিলাইয়া</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors">
              Sign in
            </Link>
            <Link href="/login" className="px-4 py-2 text-sm font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-sm">
              Start free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white overflow-hidden">
        <div className="absolute inset-0 motif-jamdani opacity-60" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-24 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-5 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur rounded-full px-4 py-1.5 text-sm font-medium mb-7 animate-float-up">
            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
            Built for Bangladesh&apos;s tailoring shops 🇧🇩
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.1] animate-float-up delay-1">
            Run your tailoring shop<br />
            <span className="bg-gradient-to-r from-amber-200 via-white to-emerald-200 bg-clip-text text-transparent">
              like never before
            </span>
          </h1>
          <p className="font-bengali text-xl sm:text-2xl text-emerald-100 mt-4 animate-float-up delay-2">
            আপনার দর্জি দোকানের সম্পূর্ণ সমাধান
          </p>
          <p className="max-w-2xl mx-auto text-emerald-100/90 text-lg mt-6 animate-float-up delay-2">
            Orders, measurements, fabric stock and customer updates — one simple app that
            keeps every stitch tracked, from the first cut to the final delivery.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-9 animate-float-up delay-3">
            <Link href="/login" className="group inline-flex items-center gap-2 bg-white text-emerald-700 px-7 py-3.5 rounded-xl font-bold hover:bg-emerald-50 transition-colors shadow-lg">
              Start free today
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link href="/login" className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/25 text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-white/20 transition-colors">
              See a live demo
            </Link>
          </div>
          <p className="text-emerald-200/70 text-sm mt-5 animate-float-up delay-4">
            No credit card · Free to get started · Set up in 5 minutes
          </p>
        </div>
        <div className="h-1.5 flag-stripe" />
      </section>

      {/* Stat strip */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-5 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { v: "7-stage", l: "order pipeline", bn: "অর্ডার পাইপলাইন" },
            { v: "৳0", l: "to get started", bn: "শুরু করতে" },
            { v: "QR", l: "measurement cards", bn: "মাপের কার্ড" },
            { v: "24/7", l: "customer tracking", bn: "ট্র্যাকিং" },
          ].map((s) => (
            <div key={s.l}>
              <p className="text-3xl font-bold text-gray-900">{s.v}</p>
              <p className="text-sm text-gray-500 mt-1">{s.l}</p>
              <p className="font-bengali text-xs text-emerald-500 mt-0.5">{s.bn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-5 py-20">
        <div className="text-center mb-14">
          <p className="font-bengali text-emerald-600 font-semibold mb-2">যা যা পাবেন</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Everything your shop needs</h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            Stop juggling khatas, phone calls and sticky notes. Silaia keeps your whole shop in one place.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, bn, desc }) => (
            <div key={title} className="group bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-4 group-hover:bg-emerald-600 transition-colors">
                <Icon className="w-6 h-6 text-emerald-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="font-bold text-gray-900">{title}</h3>
              <p className="font-bengali text-sm text-emerald-500 mt-0.5">{bn}</p>
              <p className="text-sm text-gray-500 mt-2.5 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pipeline showcase */}
      <section className="bg-gradient-to-b from-gray-50 to-white border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-5 py-20">
          <div className="text-center mb-12">
            <p className="font-bengali text-emerald-600 font-semibold mb-2">অর্ডারের ৭টি ধাপ</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Track every order, stage by stage</h2>
            <p className="text-gray-500 mt-3">From the moment it&apos;s received to the day it&apos;s delivered.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {STAGES.map((s, i) => (
              <div key={s.en} className="flex items-center gap-2 sm:gap-3">
                <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-center shadow-sm">
                  <p className="text-sm font-semibold text-gray-900">{s.en}</p>
                  <p className="font-bengali text-xs text-emerald-500">{s.bn}</p>
                </div>
                {i < STAGES.length - 1 && <ArrowRight className="w-4 h-4 text-gray-300 shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DNA Card highlight */}
      <section className="max-w-6xl mx-auto px-5 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 rounded-full px-3 py-1 text-xs font-semibold mb-4">
              <QrCode className="w-3.5 h-3.5" /> The feature no one else has
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
              Give every customer a <span className="text-gradient-brand">Measurement DNA Card</span>
            </h2>
            <p className="font-bengali text-lg text-emerald-500 mt-2">গ্রাহকের মাপ আর কখনো হারাবে না</p>
            <p className="text-gray-500 mt-4 leading-relaxed">
              Print a beautiful card with your customer&apos;s full measurements and a QR code.
              They keep it in their wallet; you never lose a measurement again. Scan it next time
              and the whole order is pre-filled.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "All measurements on one printable card",
                "QR code opens their measurements instantly",
                "Your shop branding on every card",
              ].map((t) => (
                <li key={t} className="flex items-center gap-3 text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-emerald-600" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/login" className="inline-flex items-center gap-2 mt-8 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors">
              Try it free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card mock */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-200 to-teal-200 rounded-3xl blur-2xl opacity-50" />
            <div className="relative bg-white rounded-3xl border border-gray-100 shadow-2xl overflow-hidden rotate-1 hover:rotate-0 transition-transform">
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white relative overflow-hidden">
                <div className="absolute inset-0 motif-jamdani opacity-50 pointer-events-none" />
                <div className="flex items-center justify-between relative">
                  <div className="flex items-center gap-2">
                    <Scissors className="w-5 h-5" />
                    <span className="font-bold text-lg">Silaia</span>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-200">Measurement DNA Card</span>
                </div>
                <h3 className="text-2xl font-bold mt-4 relative">Abdullah Al Mamun</h3>
                <p className="text-emerald-200 text-sm relative">Dhaka Fashion House</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-3 gap-2.5">
                  {[["38\"", "Chest"], ["31\"", "Waist"], ["39\"", "Hips"], ["17\"", "Shoulder"], ["25\"", "Sleeve"], ["29\"", "Length"]].map(([v, k]) => (
                    <div key={k} className="bg-emerald-50 rounded-xl py-3 text-center">
                      <p className="text-lg font-bold text-emerald-700">{v}</p>
                      <p className="text-xs text-gray-500">{k}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                  <QrCode className="w-4 h-4" /> Scan for a perfect fit at any branch
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-branch */}
      <section className="bg-gradient-to-b from-white to-gray-50 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-5 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Branch mock */}
            <div className="order-2 lg:order-1 relative">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-200 to-emerald-200 rounded-3xl blur-2xl opacity-40" />
              <div className="relative bg-white rounded-3xl border border-gray-100 shadow-xl p-5 space-y-3">
                {[
                  { name: "Dhaka Fashion House", meta: "124 customers · 38 active orders", active: true },
                  { name: "Gulshan Branch", meta: "61 customers · 19 active orders", active: false },
                  { name: "Chattogram Outlet", meta: "47 customers · 12 active orders", active: false },
                ].map((b) => (
                  <div
                    key={b.name}
                    className={`flex items-center gap-3 rounded-2xl border p-4 ${b.active ? "border-emerald-300 bg-emerald-50/60" : "border-gray-100"}`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${b.active ? "bg-gradient-to-br from-emerald-500 to-teal-600" : "bg-gray-100"}`}>
                      <Store className={`w-5 h-5 ${b.active ? "text-white" : "text-gray-400"}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900 truncate">{b.name}</p>
                      <p className="text-xs text-gray-500">{b.meta}</p>
                    </div>
                    {b.active && (
                      <span className="text-[11px] font-semibold text-emerald-600 bg-white rounded-full px-2.5 py-1 border border-emerald-100">
                        Active
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 rounded-full px-3 py-1 text-xs font-semibold mb-4">
                <Store className="w-3.5 h-3.5" /> New · Multi-branch
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
                One login for <span className="text-gradient-brand">all your shops</span>
              </h2>
              <p className="font-bengali text-lg text-emerald-500 mt-2">একটি লগইনে সব দোকান</p>
              <p className="text-gray-500 mt-4 leading-relaxed">
                Opening a second branch? Running shops in two cities? Add every store under one account
                and switch between them in a tap. Each branch keeps its own customers, orders and stock —
                never mixed up.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Add unlimited branches under one owner account",
                  "Switch stores instantly from the sidebar",
                  "Separate customers, orders and inventory per branch",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-gray-700">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-emerald-600" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/login" className="inline-flex items-center gap-2 mt-8 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors">
                Add your shops <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="max-w-6xl mx-auto px-5 py-20">
        <div className="text-center mb-14">
          <p className="font-bengali text-emerald-600 font-semibold mb-2">কেন সিলাইয়া বিশ্বাস করবেন</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Built to be trusted</h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            Your shop runs on trust. So does Silaia — honest pricing, private data, and tools that
            work on the phone already in your pocket.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRUST.map(({ icon: Icon, title, bn, desc }) => (
            <div key={title} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-4 mx-auto">
                <Icon className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-bold text-gray-900">{title}</h3>
              <p className="font-bengali text-sm text-emerald-500 mt-0.5">{bn}</p>
              <p className="text-sm text-gray-500 mt-2.5 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-3xl mx-auto px-5 py-20">
          <div className="text-center mb-12">
            <p className="font-bengali text-emerald-600 font-semibold mb-2">সাধারণ প্রশ্ন</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Questions, answered</h2>
          </div>
          <div className="space-y-4">
            {FAQ.map((item) => (
              <div key={item.q} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-gray-900">{item.q}</h3>
                <p className="font-bengali text-sm text-emerald-500 mt-0.5">{item.bn}</p>
                <p className="text-sm text-gray-500 mt-2.5 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative bg-gradient-to-br from-emerald-700 to-teal-700 text-white overflow-hidden">
        <div className="absolute inset-0 motif-jamdani opacity-50" />
        <div className="relative max-w-4xl mx-auto px-5 py-20 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold">Ready to grow your shop?</h2>
          <p className="font-bengali text-xl text-emerald-100 mt-3">আজই বিনামূল্যে শুরু করুন</p>
          <p className="text-emerald-100/90 mt-4 max-w-lg mx-auto">
            Join the tailoring shops modernizing how they work. Set up your shop in five minutes.
          </p>
          <Link href="/login" className="inline-flex items-center gap-2 mt-8 bg-white text-emerald-700 px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-50 transition-colors shadow-lg animate-pulse-glow">
            Create your shop — free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
        <div className="h-1.5 flag-stripe" />
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400">
        <div className="max-w-6xl mx-auto px-5 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold">Silaia</span>
            <span className="font-bengali text-sm text-gray-500">সিলাইয়া</span>
          </div>
          <p className="text-sm">Every stitch. Tracked. · Made with ❤️ for Bangladesh 🇧🇩</p>
        </div>
      </footer>
    </div>
  );
}
