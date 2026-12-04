import { Sidebar } from "@/components/silaia/sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full">
      <Sidebar />
      <main className="flex-1 ml-60 min-h-screen p-8 bg-gray-50">
        {children}
      </main>
    </div>
  );
}
