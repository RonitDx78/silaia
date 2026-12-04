"use client";
import { useState, useEffect } from "react";
import { MOCK_ORDERS, STAGE_ORDER, STAGE_LABELS } from "@/lib/data";
import { StageBadge, PriorityBadge } from "@/components/silaia/stage-badge";
import { Plus, ArrowRight, Link as LinkIcon } from "lucide-react";

function StageProgressBar({ current }: { current: string }) {
  const idx = STAGE_ORDER.indexOf(current as never);
  return (
    <div className="flex items-center gap-0.5">
      {STAGE_ORDER.slice(0, -1).map((stage, i) => (
        <div
          key={stage}
          className={`h-1 flex-1 rounded-full transition-colors ${
            i <= idx ? "bg-indigo-500" : "bg-gray-200"
          }`}
        />
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); }, []);

  const active = MOCK_ORDERS.filter(o => o.stage !== "delivered");
  const delivered = MOCK_ORDERS.filter(o => o.stage === "delivered");

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500 mt-0.5">{active.length} active · {delivered.length} delivered</p>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" />
          New Order
        </button>
      </div>

      {/* Stage filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["all", ...STAGE_ORDER].map(s => (
          <button
            key={s}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              s === "all"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
            }`}
          >
            {s === "all" ? "All Orders" : STAGE_LABELS[s as keyof typeof STAGE_LABELS]}
            {s !== "all" && (
              <span className="ml-1.5 text-gray-400">
                {MOCK_ORDERS.filter(o => o.stage === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Order Cards */}
      <div className="space-y-3">
        {MOCK_ORDERS.map(order => {
          const isOverdue = now && order.stage !== "delivered" && new Date(order.dueDate) < now;
          const balance = order.total - order.advance;

          return (
            <div
              key={order.id}
              className={`bg-white rounded-2xl border shadow-sm p-6 hover:shadow-md transition-shadow ${
                isOverdue ? "border-red-200" : "border-gray-100"
              }`}
            >
              {/* Top */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-mono text-indigo-600 font-semibold">{order.id}</span>
                      <StageBadge stage={order.stage} />
                      <PriorityBadge priority={order.priority} />
                      {isOverdue && (
                        <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                          OVERDUE
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-gray-900">{order.customerName}</h3>
                    <p className="text-sm text-gray-500">{order.garmentType}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">৳{order.total.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">Balance: ৳{balance.toLocaleString()}</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-3">
                <StageProgressBar current={order.stage} />
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  {order.tailorAssigned && (
                    <span>✂️ {order.tailorAssigned}</span>
                  )}
                  <span className={isOverdue ? "text-red-600 font-semibold" : ""}>
                    Due: {new Date(order.dueDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition-colors">
                    <LinkIcon className="w-3 h-3" />
                    Track Link
                  </button>
                  <button className="flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors font-semibold">
                    Update Stage
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
