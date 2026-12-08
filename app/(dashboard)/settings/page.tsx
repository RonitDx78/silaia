import { Scissors, Store, Bell, Zap } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-0.5">Manage your shop profile and preferences.</p>
      </div>

      {[
        { icon: Store, title: "Shop Profile", desc: "Name, location, working hours, contact number" },
        { icon: Scissors, title: "Tailors", desc: "Manage your team members and their workload" },
        { icon: Bell, title: "Notifications", desc: "WhatsApp and SMS settings for order updates" },
        { icon: Zap, title: "Eid Rush Mode", desc: "Configure capacity limits for peak seasons" },
      ].map(({ icon: Icon, title, desc }) => (
        <div key={title} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Icon className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">{title}</p>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          </div>
          <span className="text-gray-400">→</span>
        </div>
      ))}
    </div>
  );
}
