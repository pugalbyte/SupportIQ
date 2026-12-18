
"use client";

import { useEffect, useState } from "react";
import { Bell, Search, UserCircle } from "lucide-react";

export default function Topbar({ title = "Dashboard" }) {
  const [name, setName] = useState("Admin");

  useEffect(() => {
    const savedName = localStorage.getItem("supportiq-name");
    if (savedName) {
      setName(savedName);
    }

    function updateName() {
      setName(localStorage.getItem("supportiq-name") || "Admin");
    }

    window.addEventListener("storage", updateName);
    window.addEventListener("supportiq-profile-updated", updateName);

    return () => {
      window.removeEventListener("storage", updateName);
      window.removeEventListener("supportiq-profile-updated", updateName);
    };
  }, []);

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-xl font-bold text-slate-800">{title}</h2>
        <p className="text-xs text-slate-500">Welcome to SupportIQ</p>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2">
          <Search size={17} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-36 bg-transparent text-sm outline-none"
          />
        </div>

        <button className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100">
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500"></span>
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={34} className="text-blue-600" />
          <div>
            <p className="text-sm font-semibold">{name}</p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}
