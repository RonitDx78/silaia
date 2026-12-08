import { Plus, AlertTriangle } from "lucide-react";

const FABRICS = [
  { id: 1, name: "Cotton Voile", type: "Cotton", color: "White", supplier: "Dhaka Textile", costPerYard: 120, stock: 45, low: false },
  { id: 2, name: "Georgette", type: "Synthetic", color: "Red", supplier: "Narayanganj Mills", costPerYard: 180, stock: 8, low: true },
  { id: 3, name: "Katan Silk", type: "Silk", color: "Navy Blue", supplier: "Rajshahi Silk House", costPerYard: 650, stock: 20, low: false },
  { id: 4, name: "Linen Blend", type: "Linen", color: "Beige", supplier: "Dhaka Textile", costPerYard: 220, stock: 3, low: true },
  { id: 5, name: "Chiffon", type: "Synthetic", color: "Pink", supplier: "Narayanganj Mills", costPerYard: 150, stock: 30, low: false },
];

export default function InventoryPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fabric Inventory</h1>
          <p className="text-gray-500 mt-0.5">{FABRICS.length} fabrics · {FABRICS.filter(f => f.low).length} low stock</p>
        </div>
        <button className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" />
          Add Fabric
        </button>
      </div>

      {FABRICS.filter(f => f.low).length > 0 && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800 font-medium">
            {FABRICS.filter(f => f.low).length} fabrics are running low. Reorder soon.
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <th className="px-6 py-3 text-left">Fabric</th>
              <th className="px-6 py-3 text-left">Type</th>
              <th className="px-6 py-3 text-left">Color</th>
              <th className="px-6 py-3 text-left">Supplier</th>
              <th className="px-6 py-3 text-right">Cost/yard</th>
              <th className="px-6 py-3 text-right">In Stock</th>
              <th className="px-6 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {FABRICS.map(f => (
              <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-900 text-sm">{f.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{f.type}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{f.color}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{f.supplier}</td>
                <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">৳{f.costPerYard}</td>
                <td className={`px-6 py-4 text-sm font-bold text-right ${f.low ? "text-red-600" : "text-gray-900"}`}>
                  {f.stock} yds
                </td>
                <td className="px-6 py-4">
                  {f.low ? (
                    <span className="text-xs font-semibold bg-red-50 text-red-600 px-2.5 py-1 rounded-full">Low Stock</span>
                  ) : (
                    <span className="text-xs font-semibold bg-green-50 text-green-600 px-2.5 py-1 rounded-full">In Stock</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
