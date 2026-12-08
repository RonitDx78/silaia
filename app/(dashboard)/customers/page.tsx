"use client";
import { useState, useEffect } from "react";
import { customersApi, type Customer } from "@/lib/api";
import { generateDNACard } from "@/lib/dna-card";
import { NewCustomerModal } from "@/components/silaia/new-customer-modal";
import { Search, Plus, Download, Phone, ShoppingBag, Ruler, Loader2 } from "lucide-react";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [generatingCard, setGeneratingCard] = useState<string | null>(null);

  async function handleDNACard(customer: Customer) {
    setGeneratingCard(customer.id);
    try {
      await generateDNACard(customer, window.location.origin);
    } finally {
      setGeneratingCard(null);
    }
  }

  useEffect(() => {
    customersApi.list().then(setCustomers).finally(() => setLoading(false));
  }, []);

  function handleCreated(c: Customer) {
    setCustomers(prev => [c, ...prev]);
    setShowModal(false);
  }

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {showModal && <NewCustomerModal onClose={() => setShowModal(false)} onCreated={handleCreated} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 mt-0.5">{customers.length} customers — all measurements stored</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or phone..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">{customers.length === 0 ? "No customers yet. Add your first one!" : "No results for that search."}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(customer => (
          <div key={customer.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white flex items-center justify-center text-lg font-bold">
                  {customer.name[0]}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{customer.name}</h3>
                  <div className="flex items-center gap-1.5 text-gray-500 text-sm mt-0.5">
                    <Phone className="w-3 h-3" />
                    {customer.phone}
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDNACard(customer)}
                disabled={generatingCard === customer.id}
                className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-50"
              >
                {generatingCard === customer.id
                  ? <Loader2 className="w-3 h-3 animate-spin" />
                  : <Download className="w-3 h-3" />}
                DNA Card
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <ShoppingBag className="w-3 h-3" />
                  Total Orders
                </div>
                <p className="text-xl font-bold text-gray-900">{customer.total_orders}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <ShoppingBag className="w-3 h-3" />
                  Total Spent
                </div>
                <p className="text-xl font-bold text-gray-900">৳{customer.total_spent.toLocaleString()}</p>
              </div>
            </div>

            {Object.keys(customer.measurements).length > 0 && (
              <div className="border-t border-gray-100 pt-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  <Ruler className="w-3 h-3" />
                  Measurements (inches)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(customer.measurements).slice(0, 6).map(([key, val]) => (
                    <div key={key} className="text-center bg-emerald-50 rounded-lg py-1.5">
                      <p className="text-xs text-gray-500 capitalize">{key}</p>
                      <p className="text-sm font-bold text-emerald-700">{val}&quot;</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {customer.notes && (
              <p className="mt-3 text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                📝 {customer.notes}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
