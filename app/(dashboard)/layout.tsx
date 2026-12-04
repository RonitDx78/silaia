"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/silaia/sidebar";
import { useAuth } from "@/lib/auth-context";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !token) router.replace("/login");
  }, [token, isLoading, router]);

  if (isLoading || !token) return null;

  return (
    <div className="flex h-full">
      <Sidebar />
      <main className="flex-1 ml-60 min-h-screen p-8 bg-gray-50">
        {children}
      </main>
    </div>
  );
}
