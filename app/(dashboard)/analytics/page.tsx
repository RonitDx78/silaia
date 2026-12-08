import { MOCK_ORDERS, MOCK_CUSTOMERS } from "@/lib/data";
import { TrendingUp, Users, ShoppingBag, Package } from "lucide-react";

function MetricCard({ label, value, change, icon: Icon, color }: {
  label: string; value: string; change: string; icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">{change}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const totalRevenue = MOCK_ORDERS.reduce((s, o) => s + o.total, 0);
  const collected = MOCK_ORDERS.reduce((s, o) => s + o.advance, 0);
  const pending = totalRevenue - collected;

  const stageCount = MOCK_ORDERS.reduce((acc, o) => {
    acc[o.stage] = (acc[o.stage] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const garmentTypes = MOCK_ORDERS.reduce((acc, o) => {
    acc[o.garmentType] = (acc[o.garmentType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 mt-0.5">Business insights for your shop.</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Revenue"    value={`৳${totalRevenue.toLocaleString()}`} change="+12%" icon={TrendingUp}  color="bg-emerald-500" />
        <MetricCard label="Collected"        value={`৳${collected.toLocaleString()}`}    change="+8%"  icon={Package}      color="bg-green-500" />
        <MetricCard label="Pending Balance"  value={`৳${pending.toLocaleString()}`}      change=""     icon={ShoppingBag}  color="bg-amber-500" />
        <MetricCard label="Total Customers"  value={String(MOCK_CUSTOMERS.length)}       change="+1"   icon={Users}        color="bg-teal-500" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Orders by stage */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-5">Orders by Stage</h2>
          <div className="space-y-3">
            {Object.entries(stageCount).map(([stage, count]) => {
              const pct = Math.round((count / MOCK_ORDERS.length) * 100);
              return (
                <div key={stage}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-700 capitalize font-medium">{stage}</span>
                    <span className="text-gray-500">{count} order{count > 1 ? "s" : ""}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full stage-${stage}`}
                      style={{ width: `${pct}%`, opacity: 1 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Popular garments */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-5">Popular Garment Types</h2>
          <div className="space-y-3">
            {Object.entries(garmentTypes)
              .sort(([, a], [, b]) => b - a)
              .map(([type, count]) => {
                const pct = Math.round((count / MOCK_ORDERS.length) * 100);
                return (
                  <div key={type}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-700 font-medium">{type}</span>
                      <span className="text-gray-500">{count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Revenue summary */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-sm">
          <h2 className="font-semibold text-white/80 text-sm uppercase tracking-wide mb-4">Revenue Breakdown</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/20 pb-3">
              <span className="text-white/80 text-sm">Total billed</span>
              <span className="font-bold text-lg">৳{totalRevenue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/20 pb-3">
              <span className="text-white/80 text-sm">Advance collected</span>
              <span className="font-bold text-lg text-green-300">৳{collected.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80 text-sm">Pending on delivery</span>
              <span className="font-bold text-lg text-amber-300">৳{pending.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Customer leaderboard */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-5">Top Customers by Revenue</h2>
          <div className="space-y-3">
            {MOCK_CUSTOMERS.sort((a, b) => b.totalSpent - a.totalSpent).map((c, i) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="w-6 text-center text-sm font-bold text-gray-400">#{i + 1}</span>
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold">
                  {c.name[0]}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{c.name}</p>
                  <p className="text-xs text-gray-400">{c.totalOrders} orders</p>
                </div>
                <span className="text-sm font-bold text-gray-900">৳{c.totalSpent.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
