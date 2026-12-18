
"use client";

import { useState, useEffect } from "react";

import {
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function DashboardPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH REAL TICKETS
  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await fetch(`${API_URL}/tickets`);

        if (!response.ok) {
          throw new Error("Failed to fetch tickets");
        }

        const data = await response.json();
        setTickets(data);
      } catch (error) {
        console.error("Dashboard Error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchTickets();
  }, []);

  const totalTickets = tickets.length;

  const openTickets = tickets.filter(
    (ticket) =>
      ticket.status === "Open" ||
      ticket.status === "In Progress"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) =>
      ticket.status === "Resolved" ||
      ticket.status === "Closed"
  ).length;

  const highPriority = tickets.filter(
    (ticket) =>
      ticket.priority === "High" ||
      ticket.priority === "Urgent"
  ).length;

  const stats = [
    {
      title: "Total Tickets",
      value: totalTickets,
      change: "Total customer requests",
      icon: Ticket,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Open Tickets",
      value: openTickets,
      change: "Needs attention",
      icon: AlertCircle,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Resolved Tickets",
      value: resolvedTickets,
      change: "Successfully completed",
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Avg. Response",
      value: "N/A",
      change: "Response time not tracked",
      icon: Clock,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  // LAST 7 DAYS TICKET ACTIVITY
  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const count = tickets.filter((ticket) => {
      const created = new Date(ticket.createdAt);
      return created >= date && created < nextDate;
    }).length;

    return {
      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      tickets: count,
    };
  });

  const recentTickets = [...tickets]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  return (
    <div className="space-y-8">

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor your customer support performance.
        </p>
      </div>

      {loading && (
        <p className="text-sm text-slate-500">
          Loading dashboard data...
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={24} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                {item.change}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <h2 className="text-lg font-bold text-slate-800">
            Ticket Activity
          </h2>

          <p className="mb-6 text-sm text-slate-500">
            Last 7 days ticket overview
          </p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis dataKey="day" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="tickets"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-800">
            AI Insights
          </h2>

          <div className="mt-5 rounded-xl bg-blue-50 p-4">
            <p className="font-semibold text-blue-700">
              High Priority Tickets
            </p>

            <p className="mt-2 text-sm text-slate-600">
              {highPriority > 0
                ? `${highPriority} high or urgent priority tickets need attention.`
                : "No high or urgent priority tickets currently."}
            </p>
          </div>

          <div className="mt-4 rounded-xl bg-orange-50 p-4">
            <p className="font-semibold text-orange-700">
              Open Tickets
            </p>

            <p className="mt-2 text-sm text-slate-600">
              {openTickets > 0
                ? `${openTickets} tickets are still active. Monitor them for timely resolution.`
                : "All tickets are resolved or closed."}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800">
            Recent Tickets
          </h2>

          <p className="text-sm text-slate-500">
            Latest customer support requests
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Ticket ID</th>
                <th className="p-4">Subject</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {recentTickets.map((ticket) => (
                <tr
                  key={ticket._id}
                  className="border-t border-slate-100"
                >
                  <td className="p-4 font-medium text-blue-600">
                    {ticket.ticketId}
                  </td>

                  <td className="p-4">
                    {ticket.subject}
                  </td>

                  <td className="p-4">
                    {ticket.customer}
                  </td>

                  <td className="p-4">
                    {ticket.priority}
                  </td>

                  <td className="p-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
                      {ticket.status}
                    </span>
                  </td>
                </tr>
              ))}

              {!loading && recentTickets.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-6 text-center text-slate-500"
                  >
                    No tickets available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
