
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Ticket,
  Users,
  BarChart3,
  Settings,
  Headset,
  Bot,
  Clock,
  Star,
  UserRoundSearch,
  FileText,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Tickets", path: "/tickets", icon: Ticket },
  { name: "Ticket Details", path: "/ticket-details", icon: FileText },
  { name: "Agents", path: "/agents", icon: Users },
  { name: "Customer History", path: "/customers", icon: UserRoundSearch },
  { name: "SLA Tracking", path: "/sla", icon: Clock },
  { name: "Analytics", path: "/analytics", icon: BarChart3 },
  { name: "Customer Satisfaction", path: "/satisfaction", icon: Star },
  { name: "AI Assistant", path: "/assistant", icon: Bot },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-slate-200 bg-white p-5">
      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-xl bg-blue-600 p-3 text-white">
          <Headset size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">SupportIQ</h1>
          <p className="text-xs text-slate-500">AI Support Platform</p>
        </div>
      </div>

      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      <nav className="flex flex-col gap-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.path ||
            (item.path !== "/dashboard" && pathname.startsWith(item.path + "/"));

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl bg-blue-50 p-4">
        <Bot className="mb-2 text-blue-600" size={25} />
        <h3 className="text-sm font-semibold text-slate-800">
          AI Assistant
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Smart ticket classification and routing.
        </p>
      </div>
    </aside>
  );
}
