"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { ordersApi, type Order, type Customer, type Priority } from "@/lib/api";

interface Props {
  customers: Customer[];
  onClose: () => void;
  onCreated: (o: Order) => void;
}

const GARMENT_TYPES = ["Panjabi", "Sharee Blouse", "Salwar Kameez", "Shirt", "Suit", "Sherwaani", "Kids Dress", "Other"];

export function NewOrderModal({ customers, onClose, onCreated }: Props) {
  const [customerId, setCustomerId] = useState("");
  const [garmentType, setGarmentType] = useState("");
  const [customGarment, setCustomGarment] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [total, setTotal] = useState("");
  const [advance, setAdvance] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [tailor, setTailor] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerId) { setError("Please select a customer"); return; }
    setError("");
    setLoading(true);
    try {
      const order = await ordersApi.create({
        customer_id: customerId,
        garment_type: garmentType === "Other" ? customGarment : garmentType,
        priority,
        total: parseFloat(total),
        advance: advance ? parseFloat(advance) : 0,
        due_date: new Date(dueDate).toISOString(),
        tailor_assigned: tailor || undefined,
        notes,
      });
      onCreated(order);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="text-lg font-bold text-gray-900">New Order</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Customer *</label>
            <select required value={customerId} onChange={e => setCustomerId(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option value="">Select customer…</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Garment type *</label>
            <select required value={garmentType} onChange={e => setGarmentType(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option value="">Select garment…</option>
              {GARMENT_TYPES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          {garmentType === "Other" && (
            <div>
              <input required value={customGarment} onChange={e => setCustomGarment(e.target.value)}
                placeholder="Describe the garment"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Total (৳) *</label>
              <input required type="number" min="0" step="50" value={total} onChange={e => setTotal(e.target.value)}
                placeholder="1500"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Advance (৳)</label>
              <input type="number" min="0" step="50" value={advance} onChange={e => setAdvance(e.target.value)}
                placeholder="500"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Due date *</label>
              <input required type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value as Priority)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
                <option value="vip">VIP</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Assign tailor (optional)</label>
            <input value={tailor} onChange={e => setTailor(e.target.value)}
              placeholder="Master Hasan"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Special instructions…" rows={2}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 px-4 py-2.5 rounded-xl">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60">
              {loading ? "Creating…" : "Create Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
