
"use client";

import { useState, useEffect } from "react";
import { User, Bell, Shield, Palette, Save } from "lucide-react";

export default function SettingsPage() {
  const [name, setName] = useState("Admin");
  const [email, setEmail] = useState("admin@supportiq.com");
  const [notifications, setNotifications] = useState(true);
  const [theme, setTheme] = useState("Light");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedTheme = localStorage.getItem("supportiq-theme") || "Light";
    const savedName = localStorage.getItem("supportiq-name");
    const savedEmail = localStorage.getItem("supportiq-email");
    const savedNotifications = localStorage.getItem("supportiq-notifications");

    setTheme(savedTheme);

    if (savedName) setName(savedName);
    if (savedEmail) setEmail(savedEmail);

    if (savedNotifications !== null) {
      setNotifications(savedNotifications === "true");
    }

    document.documentElement.classList.toggle("dark", savedTheme === "Dark");
  }, []);

  function saveSettings(e) {
    e.preventDefault();

    localStorage.setItem("supportiq-theme", theme);
    localStorage.setItem("supportiq-name", name);
    localStorage.setItem("supportiq-email", email);
    localStorage.setItem("supportiq-notifications", String(notifications));

    // Apply selected theme
    document.documentElement.classList.toggle("dark", theme === "Dark");

    // Update Topbar profile immediately
    window.dispatchEvent(new Event("supportiq-profile-updated"));

    setMessage("Settings saved successfully!");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your SupportIQ account preferences.
        </p>
      </div>

      <form onSubmit={saveSettings} className="space-y-6">
        <section className="rounded-2xl border bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <User className="text-blue-600" />
            <h2 className="text-lg font-bold">Profile Settings</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border p-3 outline-blue-500"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border p-3 outline-blue-500"
                placeholder="Enter your email"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <Bell className="text-blue-600" />
            <h2 className="text-lg font-bold">Notifications</h2>
          </div>

          <label className="flex cursor-pointer items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-slate-500">
                Receive updates about support tickets.
              </p>
            </div>

            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
              className="h-5 w-5 accent-blue-600"
            />
          </label>
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <Palette className="text-blue-600" />
            <h2 className="text-lg font-bold">Appearance</h2>
          </div>

          <label className="mb-2 block text-sm font-medium">Theme</label>

          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="w-full rounded-xl border p-3 sm:w-64"
          >
            <option value="Light">Light</option>
            <option value="Dark">Dark</option>
          </select>
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <div className="mb-3 flex items-center gap-3">
            <Shield className="text-blue-600" />
            <h2 className="text-lg font-bold">Security</h2>
          </div>

          <p className="text-sm text-slate-500">
            Account security and access controls will be configured when
            authentication is connected.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            <Save size={18} />
            Save Settings
          </button>

          {message && (
            <p className="text-sm font-medium text-green-600">{message}</p>
          )}
        </div>
      </form>
    </div>
  );
}
