import { MOCK_CUSTOMERS } from "@/lib/data";
import { Search, Plus, Download, Phone, ShoppingBag, Ruler } from "lucide-react";

export default function CustomersPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 mt-0.5">{MOCK_CUSTOMERS.length} customers — all measurements stored</p>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or phone..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Customer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOCK_CUSTOMERS.map(customer => (
          <div key={customer.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
            {/* Top row */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white flex items-center justify-center text-lg font-bold">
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
              <button className="flex items-center gap-1.5 text-xs text-indigo-600 font-semibold bg-indigo-50 px-2.5 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">
                <Download className="w-3 h-3" />
                DNA Card
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <ShoppingBag className="w-3 h-3" />
                  Total Orders
                </div>
                <p className="text-xl font-bold text-gray-900">{customer.totalOrders}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <ShoppingBag className="w-3 h-3" />
                  Total Spent
                </div>
                <p className="text-xl font-bold text-gray-900">৳{customer.totalSpent.toLocaleString()}</p>
              </div>
            </div>

            {/* Measurements preview */}
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                <Ruler className="w-3 h-3" />
                Measurements (inches)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(customer.measurements).slice(0, 6).map(([key, val]) => (
                  <div key={key} className="text-center bg-indigo-50 rounded-lg py-1.5">
                    <p className="text-xs text-gray-500 capitalize">{key}</p>
                    <p className="text-sm font-bold text-indigo-700">{val}&quot;</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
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
