"use client";
import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import { ordersApi, type TrackedOrder, STAGE_LABELS } from "@/lib/api";
import { CheckCircle2, Circle, Clock, Phone, Loader2, Scissors } from "lucide-react";

const STAGE_ORDER = ["received", "cutting", "stitching", "finishing", "trial", "ready", "delivered"];

const STAGE_BN: Record<string, string> = {
  received: "গৃহীত", cutting: "কাটিং", stitching: "সেলাই",
  finishing: "ফিনিশিং", trial: "ট্রায়াল", ready: "প্রস্তুত", delivered: "ডেলিভারি",
};

function TrackPageInner() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<TrackedOrder | null>(null);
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
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-gray-500 text-lg font-medium">Order not found</p>
          <p className="font-bengali text-gray-500">অর্ডার খুঁজে পাওয়া যায়নি</p>
          <p className="text-gray-400 text-sm mt-1">Check the link and try again. · লিংকটি আবার দেখুন।</p>
        </div>
      </div>
    );
  }

  const currentIdx = STAGE_ORDER.indexOf(order.stage);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl max-w-md w-full overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 motif-jamdani opacity-50 pointer-events-none" />
          <div className="relative">
            {order.shop_name && (
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                  <Scissors className="w-4 h-4" />
                </div>
                <span className="font-semibold">{order.shop_name}</span>
              </div>
            )}
            <span className="text-sm font-mono opacity-80">{order.id}</span>
            <h1 className="text-2xl font-bold mt-1">{order.customer_name}</h1>
            <p className="text-emerald-200 mt-1">{order.garment_type}</p>
            <div className="mt-6 flex items-center gap-2">
              <span className={`stage-${order.stage} px-3 py-1 rounded-full text-sm font-semibold`}>
                {STAGE_LABELS[order.stage]}
              </span>
              <span className="font-bengali text-sm text-emerald-100">{STAGE_BN[order.stage]}</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-5">
            Order Progress <span className="font-bengali normal-case tracking-normal">· অর্ডারের অবস্থা</span>
          </p>
          <div className="space-y-4">
            {STAGE_ORDER.filter(s => s !== "delivered").map((stage, i) => {
              const done = i < currentIdx;
              const active = i === currentIdx;
              const histEntry = order.stage_history.find(h => h.stage === stage);
              return (
                <div key={stage} className="flex items-start gap-3">
                  <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    done ? "bg-green-100" : active ? "bg-emerald-100" : "bg-gray-100"
                  }`}>
                    {done
                      ? <CheckCircle2 className="w-4 h-4 text-green-600" />
                      : active
                      ? <Clock className="w-4 h-4 text-emerald-600 animate-pulse" />
                      : <Circle className="w-4 h-4 text-gray-300" />
                    }
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${
                      done ? "text-green-700" : active ? "text-emerald-700" : "text-gray-400"
                    }`}>
                      {STAGE_LABELS[stage]}
                      <span className="font-bengali font-normal text-gray-400 ml-1.5">{STAGE_BN[stage]}</span>
                      {active && <span className="ml-1.5 text-xs font-normal animate-pulse">← চলছে</span>}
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
            <p className="text-xs text-gray-500">Ready by <span className="font-bengali">· ডেলিভারি</span></p>
            <p className="text-sm font-semibold text-gray-900">
              {new Date(order.due_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          {order.shop_phone && (
            <a href={`tel:${order.shop_phone}`} className="flex items-center gap-1.5 text-sm text-emerald-600 font-semibold bg-emerald-50 px-3 py-2 rounded-xl hover:bg-emerald-100 transition-colors">
              <Phone className="w-4 h-4" />
              Call Shop
            </a>
          )}
        </div>

        <div className="text-center py-3 border-t border-gray-100">
          <p className="text-xs text-gray-400">Tracked by <span className="font-semibold text-emerald-600">Silaia</span></p>
        </div>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
      </div>
    }>
      <TrackPageInner />
    </Suspense>
  );
}
