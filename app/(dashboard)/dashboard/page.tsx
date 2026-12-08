"use client";
import { useState, useEffect } from "react";
import { analyticsApi, ordersApi, type Order, type AnalyticsSummary, STAGE_LABELS } from "@/lib/api";
import { StageBadge, PriorityBadge } from "@/components/silaia/stage-badge";
import { useAuth } from "@/lib/auth-context";
import { TrendingUp, Users, ShoppingBag, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

function greeting(hour: number): { en: string; bn: string } {
  if (hour < 12) return { en: "Good morning", bn: "শুভ সকাল" };
  if (hour < 17) return { en: "Good afternoon", bn: "শুভ অপরাহ্ন" };
  return { en: "Good evening", bn: "শুভ সন্ধ্যা" };
}

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string; sub: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 flex items-start gap-4 shadow-sm">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState<Date | null>(null);
  const { shopName } = useAuth();

  useEffect(() => {
    setNow(new Date());
    Promise.all([analyticsApi.summary(), ordersApi.list()])
      .then(([s, orders]) => {
        setSummary(s);
        const sorted = [...orders].sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ).slice(0, 5);
        setRecentOrders(sorted);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !summary) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  const readyCount = summary.orders_by_stage["ready"] ?? 0;
  const urgentCount = Object.values(recentOrders).filter(o => o.priority === "urgent" || o.priority === "vip").length;

  const g = greeting(now ? now.getHours() : 9);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white px-6 py-6">
        <div className="absolute inset-0 motif-jamdani opacity-50" />
        <div className="relative">
          <p className="font-bengali text-emerald-200 text-sm">{g.bn} 👋</p>
          <h1 className="text-2xl font-bold">{g.en}{shopName ? `, ${shopName}` : ""}</h1>
          <p className="text-emerald-100/90 mt-1 text-sm">Here&apos;s what&apos;s happening at your shop today.</p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 flag-stripe" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Orders" value={String(summary.active_orders)} sub={`${urgentCount} urgent`} icon={ShoppingBag} color="bg-emerald-500" />
        <StatCard label="Ready to Pick" value={String(readyCount)} sub="notify them" icon={CheckCircle2} color="bg-green-500" />
        <StatCard label="Pending Balance" value={`৳${summary.pending_balance.toLocaleString()}`} sub="collect on delivery" icon={TrendingUp} color="bg-amber-500" />
        <StatCard label="Total Revenue" value={`৳${summary.total_revenue.toLocaleString()}`} sub={`${summary.total_orders} orders`} icon={Users} color="bg-teal-500" />
      </div>

      {summary.overdue_count > 0 && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <p className="text-sm text-red-700 font-medium">
            {summary.overdue_count} order{summary.overdue_count > 1 ? "s are" : " is"} overdue. Check the Orders page.
          </p>
        </div>
      )}

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          <a href="/orders" className="text-sm text-emerald-600 font-medium hover:underline">View all</a>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">No orders yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="px-6 py-3 text-left">Order</th>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Garment</th>
                <th className="px-6 py-3 text-left">Stage</th>
                <th className="px-6 py-3 text-left">Priority</th>
                <th className="px-6 py-3 text-left">Due</th>
                <th className="px-6 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map(order => {
                const isOverdue = now && order.stage !== "delivered" && new Date(order.due_date) < now;
                return (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono text-emerald-600">{order.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{order.customer_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{order.garment_type}</td>
                    <td className="px-6 py-4"><StageBadge stage={order.stage} /></td>
                    <td className="px-6 py-4"><PriorityBadge priority={order.priority} /></td>
                    <td className={`px-6 py-4 text-sm ${isOverdue ? "text-red-600 font-semibold" : "text-gray-600"}`}>
                      {new Date(order.due_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                      {isOverdue && " ⚠️"}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">৳{order.total.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-3">Orders by Stage</p>
          <div className="space-y-2">
            {(["received", "cutting", "stitching", "finishing", "trial", "ready"] as const).map(stage => {
              const count = summary.orders_by_stage[stage] ?? 0;
              const total = summary.total_orders || 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={stage}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600">{STAGE_LABELS[stage]}</span>
                    <span className="font-semibold text-gray-900">{count}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-3">Top Customers</p>
          {summary.top_customers.length === 0 ? (
            <p className="text-sm text-gray-400">No customers yet.</p>
          ) : (
            <div className="space-y-3">
              {summary.top_customers.map(c => (
                <div key={c.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                      {c.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.total_orders} orders</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">৳{c.total_spent.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
