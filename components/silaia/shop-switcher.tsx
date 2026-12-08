"use client";
import { useEffect, useRef, useState } from "react";
import { Store, ChevronsUpDown, Plus, Check, Loader2 } from "lucide-react";
import { shopsApi, type ShopBranch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export function ShopSwitcher() {
  const { shopName, userName, setActiveShop } = useAuth();
  const [open, setOpen] = useState(false);
  const [shops, setShops] = useState<ShopBranch[]>([]);
  const [loading, setLoading] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setAdding(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function loadShops() {
    setLoading(true);
    setError(null);
    try {
      setShops(await shopsApi.list());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load stores");
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && shops.length === 0) loadShops();
  }

  async function handleSwitch(shop: ShopBranch) {
    if (shop.is_active) { setOpen(false); return; }
    setSwitchingId(shop.id);
    setError(null);
    try {
      await shopsApi.activate(shop.id);
      setActiveShop(shop.name);
      // Reload so every page refetches data scoped to the new active store.
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to switch store");
      setSwitchingId(null);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const created = await shopsApi.create({
        name: newName.trim(),
        address: newAddress.trim() || undefined,
      });
      // Activate the new store immediately so the owner lands inside it.
      await shopsApi.activate(created.id);
      setActiveShop(created.name);
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create store");
      setCreating(false);
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        className="w-full flex items-center gap-2.5 rounded-xl border border-gray-200 px-3 py-2.5 text-left hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
          <Store className="w-4 h-4 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-gray-900 truncate">{shopName ?? "Select store"}</p>
          {userName && <p className="text-[11px] text-gray-400 truncate">{userName}</p>}
        </div>
        <ChevronsUpDown className="w-4 h-4 text-gray-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-100">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Your stores <span className="font-bengali font-normal normal-case tracking-normal">· আপনার দোকান</span>
            </p>
          </div>

          <div className="max-h-64 overflow-y-auto py-1">
            {loading && (
              <div className="flex items-center gap-2 px-3 py-3 text-xs text-gray-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading stores…
              </div>
            )}
            {!loading && shops.map((shop) => (
              <button
                key={shop.id}
                onClick={() => handleSwitch(shop)}
                disabled={switchingId !== null}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-gray-50 transition-colors disabled:opacity-60",
                  shop.is_active && "bg-emerald-50/60"
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{shop.name}</p>
                  <p className="text-[11px] text-gray-400">
                    {shop.customer_count} customers · {shop.order_count} orders
                  </p>
                </div>
                {switchingId === shop.id ? (
                  <Loader2 className="w-4 h-4 text-emerald-500 animate-spin shrink-0" />
                ) : shop.is_active ? (
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : null}
              </button>
            ))}
          </div>

          {error && <p className="px-3 py-2 text-[11px] text-red-500">{error}</p>}

          <div className="border-t border-gray-100 p-2">
            {!adding ? (
              <button
                onClick={() => setAdding(true)}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm font-medium text-emerald-600 hover:bg-emerald-50 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add a store
                <span className="font-bengali text-xs text-emerald-300">নতুন দোকান</span>
              </button>
            ) : (
              <form onSubmit={handleCreate} className="space-y-2 p-1">
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Store name"
                  className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm focus:border-emerald-400 focus:outline-none"
                />
                <input
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="Address (optional)"
                  className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm focus:border-emerald-400 focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={creating || !newName.trim()}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 text-white text-sm font-medium py-1.5 hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAdding(false); setNewName(""); setNewAddress(""); }}
                    className="rounded-lg border border-gray-200 text-sm text-gray-500 px-3 py-1.5 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
