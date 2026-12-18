
"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/tickets": "Tickets",
  "/agents": "Agents",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const title = pageTitles[pathname] || "SupportIQ";

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <div className="ml-64 min-h-screen">
        <Topbar title={title} />

        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
