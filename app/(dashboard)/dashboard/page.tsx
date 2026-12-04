"use client";
import { useState, useEffect } from "react";
import { MOCK_ORDERS, MOCK_CUSTOMERS, STAGE_LABELS } from "@/lib/data";
import { StageBadge, PriorityBadge } from "@/components/silaia/stage-badge";
import { TrendingUp, Users, ShoppingBag, Clock, AlertCircle, CheckCircle2 } from "lucide-react";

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
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); }, []);

  const totalRevenue = MOCK_ORDERS.reduce((s, o) => s + o.total, 0);
  const pendingBalance = MOCK_ORDERS.reduce((s, o) => s + (o.total - o.advance), 0);
  const readyOrders = MOCK_ORDERS.filter(o => o.stage === "ready").length;
  const overdueOrders = now ? MOCK_ORDERS.filter(o =>
    o.stage !== "delivered" && new Date(o.dueDate) < now
  ).length : 0;

  const recentOrders = [...MOCK_ORDERS]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Good morning 👋</h1>
        <p className="text-gray-500 mt-1">Here&apos;s what&apos;s happening at your shop today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Orders"  value={String(MOCK_ORDERS.filter(o => o.stage !== "delivered").length)} sub="2 urgent" icon={ShoppingBag} color="bg-indigo-500" />
        <StatCard label="Customers"      value={String(MOCK_CUSTOMERS.length)} sub="+1 this week" icon={Users} color="bg-purple-500" />
        <StatCard label="Ready to Pick"  value={String(readyOrders)} sub="notify them" icon={CheckCircle2} color="bg-green-500" />
        <StatCard label="Pending Balance" value={`৳${pendingBalance.toLocaleString()}`} sub="collect on delivery" icon={TrendingUp} color="bg-amber-500" />
      </div>

      {/* Alerts */}
      {overdueOrders > 0 && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <p className="text-sm text-red-700 font-medium">
            {overdueOrders} order{overdueOrders > 1 ? "s are" : " is"} overdue. Check the Orders page.
          </p>
        </div>
      )}

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          <a href="/orders" className="text-sm text-indigo-600 font-medium hover:underline">View all</a>
        </div>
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
              const isOverdue = now && order.stage !== "delivered" && new Date(order.dueDate) < now;
              return (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-mono text-indigo-600">{order.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{order.customerName}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{order.garmentType}</td>
                  <td className="px-6 py-4"><StageBadge stage={order.stage} /></td>
                  <td className="px-6 py-4"><PriorityBadge priority={order.priority} /></td>
                  <td className={`px-6 py-4 text-sm ${isOverdue ? "text-red-600 font-semibold" : "text-gray-600"}`}>
                    {new Date(order.dueDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    {isOverdue && " ⚠️"}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">৳{order.total.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-3">Orders by Stage</p>
          <div className="space-y-2">
            {(["received", "cutting", "stitching", "finishing", "trial", "ready"] as const).map(stage => {
              const count = MOCK_ORDERS.filter(o => o.stage === stage).length;
              const pct = Math.round((count / MOCK_ORDERS.length) * 100);
              return (
                <div key={stage}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600 capitalize">{STAGE_LABELS[stage]}</span>
                    <span className="font-semibold text-gray-900">{count}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full stage-${stage}`} style={{ width: `${pct}%`, background: "currentColor" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-3">Top Customers</p>
          <div className="space-y-3">
            {MOCK_CUSTOMERS.sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 4).map(c => (
              <div key={c.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                    {c.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{c.name}</p>
                    <p className="text-xs text-gray-400">{c.totalOrders} orders</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900">৳{c.totalSpent.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-sm">
          <Clock className="w-6 h-6 mb-3 opacity-80" />
          <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">Total Revenue</p>
          <p className="text-3xl font-bold mb-1">৳{totalRevenue.toLocaleString()}</p>
          <p className="text-xs opacity-70">Across {MOCK_ORDERS.length} orders</p>
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-xs opacity-70 mb-0.5">Avg. order value</p>
            <p className="text-lg font-semibold">৳{Math.round(totalRevenue / MOCK_ORDERS.length).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
