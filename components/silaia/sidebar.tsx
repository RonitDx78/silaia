"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Users, ShoppingBag, BarChart3,
  Scissors, Package, Settings, Zap, LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

const NAV = [
  { label: "Dashboard",  bn: "ড্যাশবোর্ড",  href: "/dashboard",  icon: LayoutDashboard },
  { label: "Customers",  bn: "গ্রাহক",       href: "/customers",  icon: Users },
  { label: "Orders",     bn: "অর্ডার",       href: "/orders",     icon: ShoppingBag },
  { label: "Inventory",  bn: "স্টক",         href: "/inventory",  icon: Package },
  { label: "Analytics",  bn: "হিসাব",        href: "/analytics",  icon: BarChart3 },
  { label: "Settings",   bn: "সেটিংস",       href: "/settings",   icon: Settings },
];

export function Sidebar() {
  const path = usePathname();
  const { shopName, userName, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-60 bg-white border-r border-gray-100 flex flex-col">
      <div className="h-1 flag-stripe" />
      {/* Logo + shop name */}
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900">Silaia</span>
          <span className="font-bengali text-xs text-gray-400">সিলাইয়া</span>
        </div>
        {shopName && (
          <div>
            <p className="text-xs font-semibold text-gray-900 truncate">{shopName}</p>
            {userName && <p className="text-xs text-gray-400 truncate">{userName}</p>}
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ label, bn, href, icon: Icon }) => {
          const active = path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon className={cn("w-4 h-4 shrink-0", active ? "text-indigo-600" : "text-gray-400")} />
              <span className="flex items-baseline gap-1.5">
                {label}
                <span className={cn("font-bengali text-xs", active ? "text-indigo-400" : "text-gray-300")}>{bn}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Eid Mode Banner */}
      <div className="mx-3 mb-3 p-3 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100">
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-3.5 h-3.5 text-indigo-600" />
          <span className="text-xs font-semibold text-indigo-700">Eid Rush Mode</span>
        </div>
        <p className="text-xs text-gray-500 mb-2">Manage the Eid surge smartly</p>
        <button className="w-full text-xs font-medium bg-indigo-600 text-white rounded-lg py-1.5 hover:bg-indigo-700 transition-colors">
          Activate
        </button>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="mx-3 mb-4 flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Sign out
      </button>
    </aside>
  );
}
