"use client";
import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import { ordersApi, type Order, STAGE_LABELS } from "@/lib/api";
import { CheckCircle2, Circle, Clock, Phone, Loader2 } from "lucide-react";

const STAGE_ORDER = ["received", "cutting", "stitching", "finishing", "trial", "ready", "delivered"];

function TrackPageInner() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    ordersApi.trackPublic(id)
      .then(setOrder)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-gray-500 text-lg font-medium">Order not found</p>
          <p className="text-gray-400 text-sm mt-1">Check the link and try again.</p>
        </div>
      </div>
    );
  }

  const currentIdx = STAGE_ORDER.indexOf(order.stage);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl max-w-md w-full overflow-hidden">
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 px-6 py-8 text-white">
          <span className="text-sm font-mono opacity-80">{order.id}</span>
          <h1 className="text-2xl font-bold mt-1">{order.customer_name}</h1>
          <p className="text-indigo-200 mt-1">{order.garment_type}</p>
          <div className="mt-6">
            <span className={`stage-${order.stage} px-3 py-1 rounded-full text-sm font-semibold`}>
              {STAGE_LABELS[order.stage]}
            </span>
          </div>
        </div>

        <div className="px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-5">Order Progress</p>
          <div className="space-y-4">
            {STAGE_ORDER.filter(s => s !== "delivered").map((stage, i) => {
              const done = i < currentIdx;
              const active = i === currentIdx;
              const histEntry = order.stage_history.find(h => h.stage === stage);
              return (
                <div key={stage} className="flex items-start gap-3">
                  <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    done ? "bg-green-100" : active ? "bg-indigo-100" : "bg-gray-100"
                  }`}>
                    {done
                      ? <CheckCircle2 className="w-4 h-4 text-green-600" />
                      : active
                      ? <Clock className="w-4 h-4 text-indigo-600 animate-pulse" />
                      : <Circle className="w-4 h-4 text-gray-300" />
                    }
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${
                      done ? "text-green-700" : active ? "text-indigo-700" : "text-gray-400"
                    }`}>
                      {STAGE_LABELS[stage]}
                      {active && <span className="ml-1.5 text-xs font-normal animate-pulse">← In progress</span>}
                    </p>
                    {histEntry && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(histEntry.timestamp).toLocaleDateString("en-GB", {
                          day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                        })}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-gray-100 px-6 py-4 bg-gray-50 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Ready by</p>
            <p className="text-sm font-semibold text-gray-900">
              {new Date(order.due_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <a href="tel:01711000000" className="flex items-center gap-1.5 text-sm text-indigo-600 font-semibold bg-indigo-50 px-3 py-2 rounded-xl hover:bg-indigo-100 transition-colors">
            <Phone className="w-4 h-4" />
            Call Shop
          </a>
        </div>

        <div className="text-center py-3 border-t border-gray-100">
          <p className="text-xs text-gray-400">Tracked by <span className="font-semibold text-indigo-600">Silaia</span></p>
        </div>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
      </div>
    }>
      <TrackPageInner />
    </Suspense>
  );
}
