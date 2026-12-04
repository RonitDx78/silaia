import { MOCK_ORDERS, STAGE_ORDER, STAGE_LABELS } from "@/lib/data";
import { CheckCircle2, Circle, Clock, Phone } from "lucide-react";

export default function TrackPage({ params }: { params: { id: string } }) {
  const order = MOCK_ORDERS.find(o => o.id === params.id) ?? MOCK_ORDERS[0];
  const currentIdx = STAGE_ORDER.indexOf(order.stage);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 px-6 py-8 text-white">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-mono opacity-80">{order.id}</span>
          </div>
          <h1 className="text-2xl font-bold">{order.customerName}</h1>
          <p className="text-indigo-200 mt-1">{order.garmentType}</p>

          <div className="mt-6 flex items-center gap-2">
            <span className={`stage-${order.stage} px-3 py-1 rounded-full text-sm font-semibold`}>
              {STAGE_LABELS[order.stage]}
            </span>
          </div>
        </div>

        {/* Progress */}
        <div className="px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-5">Order Progress</p>
          <div className="space-y-4">
            {STAGE_ORDER.filter(s => s !== "delivered").map((stage, i) => {
              const done = i < currentIdx;
              const active = i === currentIdx;
              const histEntry = order.stageHistory.find(h => h.stage === stage);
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

        {/* Footer */}
        <div className="border-t border-gray-100 px-6 py-4 bg-gray-50 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Ready by</p>
            <p className="text-sm font-semibold text-gray-900">
              {new Date(order.dueDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <a href={`tel:01711000000`} className="flex items-center gap-1.5 text-sm text-indigo-600 font-semibold bg-indigo-50 px-3 py-2 rounded-xl hover:bg-indigo-100 transition-colors">
            <Phone className="w-4 h-4" />
            Call Shop
          </a>
        </div>

        {/* Silaia brand */}
        <div className="text-center py-3 border-t border-gray-100">
          <p className="text-xs text-gray-400">Tracked by <span className="font-semibold text-indigo-600">Silaia</span></p>
        </div>
      </div>
    </div>
  );
}
