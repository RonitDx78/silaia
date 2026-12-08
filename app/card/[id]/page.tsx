"use client";
import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import { customersApi, type CustomerCard } from "@/lib/api";
import { Scissors, Ruler, Loader2, QrCode } from "lucide-react";

function CardPageInner() {
  const params = useParams();
  const id = params.id as string;
  const [card, setCard] = useState<CustomerCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    customersApi.cardPublic(id)
      .then(setCard)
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

  if (notFound || !card) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-gray-500 text-lg font-medium">Card not found</p>
          <p className="text-gray-400 text-sm mt-1">Check the link and try again.</p>
        </div>
      </div>
    );
  }

  const entries = Object.entries(card.measurements);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl max-w-md w-full overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-7 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                <Scissors className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold">Silaia</span>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-200">
              Measurement DNA Card
            </span>
          </div>
          <h1 className="text-2xl font-bold mt-5">{card.name}</h1>
          <p className="text-emerald-200 text-sm mt-0.5">{card.shop_name}</p>
        </div>

        <div className="px-6 py-6">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400 mb-4">
            <Ruler className="w-3.5 h-3.5" />
            Body Measurements (inches)
          </div>

          {entries.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No measurements recorded yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {entries.map(([key, val]) => (
                <div key={key} className="bg-emerald-50 rounded-xl py-3 text-center">
                  <p className="text-lg font-bold text-emerald-700">{val}&quot;</p>
                  <p className="text-xs text-gray-500 capitalize mt-0.5">{key}</p>
                </div>
              ))}
            </div>
          )}

          {card.notes && (
            <p className="mt-4 text-sm text-gray-600 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
              📝 {card.notes}
            </p>
          )}
        </div>

        <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
          <p className="text-xs text-gray-500 flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5" />
            Present at any Silaia-partnered tailor for a perfect fit.
          </p>
        </div>

        <div className="text-center py-3 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Every stitch. Tracked by <span className="font-semibold text-emerald-600">Silaia</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
      </div>
    }>
      <CardPageInner />
    </Suspense>
  );
}
