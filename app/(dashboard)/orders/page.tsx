"use client";
import { useState, useEffect } from "react";
import { ordersApi, customersApi, type Order, type Customer, STAGE_ORDER, STAGE_LABELS } from "@/lib/api";
import { StageBadge, PriorityBadge } from "@/components/silaia/stage-badge";
import { NewOrderModal } from "@/components/silaia/new-order-modal";
import { useAuth } from "@/lib/auth-context";
import { buildMessage, whatsAppUrl } from "@/lib/whatsapp";
import { Plus, ArrowRight, Link as LinkIcon, Loader2, MessageCircle } from "lucide-react";

const STAGE_LABELS_LOCAL = STAGE_LABELS;
const STAGE_ORDER_LOCAL = [...STAGE_ORDER];

function StageProgressBar({ current }: { current: string }) {
  const idx = STAGE_ORDER_LOCAL.indexOf(current as Order["stage"]);
  return (
    <div className="flex items-center gap-0.5">
      {STAGE_ORDER_LOCAL.slice(0, -1).map((stage, i) => (
        <div key={stage}
          className={`h-1 flex-1 rounded-full transition-colors ${i <= idx ? "bg-emerald-500" : "bg-gray-200"}`}
        />
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [stageFilter, setStageFilter] = useState("all");
  const { shopName } = useAuth();

  useEffect(() => {
    setNow(new Date());
    Promise.all([ordersApi.list(), customersApi.list()])
      .then(([o, c]) => { setOrders(o); setCustomers(c); })
      .finally(() => setLoading(false));
  }, []);

  function handleOrderCreated(order: Order) {
    setOrders(prev => [order, ...prev]);
    setShowModal(false);
  }

  async function handleStageUpdate(orderId: string, currentStage: string) {
    const idx = STAGE_ORDER_LOCAL.indexOf(currentStage as Order["stage"]);
    if (idx >= STAGE_ORDER_LOCAL.length - 1) return;
    const nextStage = STAGE_ORDER_LOCAL[idx + 1] as Order["stage"];
    try {
      const updated = await ordersApi.updateStage(orderId, nextStage);
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
    } catch { /* handled silently */ }
  }

  function copyTrackLink(orderId: string) {
    const url = `${window.location.origin}/track/${orderId}`;
    navigator.clipboard.writeText(url);
  }

  function notifyOnWhatsApp(order: Order) {
    const customer = customers.find(c => c.id === order.customer_id);
    if (!customer?.phone) return;
    const trackUrl = `${window.location.origin}/track/${order.id}`;
    const message = buildMessage(order, shopName ?? "আপনার দোকান", trackUrl);
    window.open(whatsAppUrl(customer.phone, message), "_blank");
  }

  const filtered = stageFilter === "all" ? orders : orders.filter(o => o.stage === stageFilter);
  const active = orders.filter(o => o.stage !== "delivered");
  const delivered = orders.filter(o => o.stage === "delivered");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {showModal && (
        <NewOrderModal customers={customers} onClose={() => setShowModal(false)} onCreated={handleOrderCreated} />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500 mt-0.5">{active.length} active · {delivered.length} delivered</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          New Order
        </button>
      </div>

      {/* Stage filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["all", ...STAGE_ORDER_LOCAL].map(s => (
          <button key={s}
            onClick={() => setStageFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              stageFilter === s
                ? "bg-emerald-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:border-emerald-300"
            }`}
          >
            {s === "all" ? "All Orders" : STAGE_LABELS_LOCAL[s]}
            {s !== "all" && (
              <span className="ml-1.5 text-current opacity-60">
                {orders.filter(o => o.stage === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">No orders yet. Create your first order!</p>
        </div>
      )}

      {/* Order Cards */}
      <div className="space-y-3">
        {filtered.map(order => {
          const isOverdue = now && order.stage !== "delivered" && new Date(order.due_date) < now;
          const balance = order.total - order.advance;
          return (
            <div key={order.id}
              className={`bg-white rounded-2xl border shadow-sm p-6 hover:shadow-md transition-shadow ${
                isOverdue ? "border-red-200" : "border-gray-100"
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-mono text-emerald-600 font-semibold">{order.id}</span>
                    <StageBadge stage={order.stage} />
                    <PriorityBadge priority={order.priority} />
                    {isOverdue && (
                      <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">OVERDUE</span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-gray-900">{order.customer_name}</h3>
                  <p className="text-sm text-gray-500">{order.garment_type}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">৳{order.total.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">Balance: ৳{balance.toLocaleString()}</p>
                </div>
              </div>

              <div className="mb-3">
                <StageProgressBar current={order.stage} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  {order.tailor_assigned && <span>✂️ {order.tailor_assigned}</span>}
                  <span className={isOverdue ? "text-red-600 font-semibold" : ""}>
                    Due: {new Date(order.due_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => notifyOnWhatsApp(order)}
                    className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors font-semibold ${
                      order.stage === "ready"
                        ? "text-white bg-emerald-600 hover:bg-emerald-700 animate-pulse-glow"
                        : "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                    }`}
                    title="Send a WhatsApp update to the customer"
                  >
                    <MessageCircle className="w-3 h-3" />
                    {order.stage === "ready" ? "Notify — Ready!" : "WhatsApp"}
                  </button>
                  <button
                    onClick={() => copyTrackLink(order.id)}
                    className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                    title="Copy tracking link"
                  >
                    <LinkIcon className="w-3 h-3" />
                    Track Link
                  </button>
                  {order.stage !== "delivered" && (
                    <button
                      onClick={() => handleStageUpdate(order.id, order.stage)}
                      className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors font-semibold"
                    >
                      Next Stage
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
