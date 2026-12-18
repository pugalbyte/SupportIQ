
"use client";

import { useState, useEffect } from "react";
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  Timer,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const SLA_HOURS = {
  Urgent: 1,
  High: 4,
  Medium: 24,
  Low: 48,
};

function getSLA(ticket) {
  const hours = SLA_HOURS[ticket.priority] || 24;
  const created = new Date(ticket.createdAt).getTime();
  const deadline = created + hours * 60 * 60 * 1000;
  const now = Date.now();

  if (["Resolved", "Closed"].includes(ticket.status)) {
    return {
      label: "Completed",
      color: "text-green-600 bg-green-50",
      deadline,
    };
  }

  if (now > deadline) {
    return {
      label: "Breached",
      color: "text-red-600 bg-red-50",
      deadline,
    };
  }

  const remaining = deadline - now;
  const totalMinutes = Math.floor(remaining / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hoursLeft = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  return {
    label: days > 0
      ? `${days}d ${hoursLeft}h left`
      : `${hoursLeft}h ${minutes}m left`,
    color: "text-blue-600 bg-blue-50",
    deadline,
  };
}

export default function SLAPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

  async function fetchTickets() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/tickets`);

      if (!response.ok) {
        throw new Error("Unable to load tickets");
      }

      const data = await response.json();
      setTickets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTickets();

    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  async function updateStatus(id, status) {
    try {
      const response = await fetch(`${API_URL}/tickets/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket._id === id ? data.ticket : ticket
        )
      );
    } catch (err) {
      alert(err.message);
    }
  }

  const active = tickets.filter(
    (ticket) => !["Resolved", "Closed"].includes(ticket.status)
  ).length;

  const resolved = tickets.length - active;

  const breached = tickets.filter((ticket) => {
    if (["Resolved", "Closed"].includes(ticket.status)) return false;

    const hours = SLA_HOURS[ticket.priority] || 24;
    const deadline =
      new Date(ticket.createdAt).getTime() + hours * 60 * 60 * 1000;

    return currentTime > deadline;
  }).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          SLA Tracking
        </h1>
        <p className="text-slate-500">
          Monitor ticket deadlines and resolution status.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <Clock className="mb-3 text-blue-600" />
          <p className="text-sm text-slate-500">Active Tickets</p>
          <h2 className="text-3xl font-bold">{active}</h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <CheckCircle className="mb-3 text-green-600" />
          <p className="text-sm text-slate-500">Resolved Tickets</p>
          <h2 className="text-3xl font-bold">{resolved}</h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <AlertTriangle className="mb-3 text-red-600" />
          <p className="text-sm text-slate-500">SLA Breached</p>
          <h2 className="text-3xl font-bold">{breached}</h2>
        </div>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">
          SLA Target Rules
        </h2>

        <div className="grid gap-3 sm:grid-cols-4">
          {Object.entries(SLA_HOURS).map(([priority, hours]) => (
            <div key={priority} className="rounded-lg bg-slate-50 p-3">
              <p className="font-semibold">{priority}</p>
              <p className="text-sm text-slate-500">
                {hours} {hours === 1 ? "Hour" : "Hours"}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <Timer className="text-blue-600" />
          Ticket SLA Overview
        </h2>

        {loading ? (
          <p>Loading tickets...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : tickets.length === 0 ? (
          <p className="text-slate-500">No tickets found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-3">Ticket ID</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">SLA Target</th>
                  <th className="p-3">Time Remaining</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {tickets.map((ticket) => {
                  const sla = getSLA(ticket);

                  return (
                    <tr key={ticket._id} className="border-b">
                      <td className="p-3 font-medium">
                        {ticket.ticketId}
                      </td>

                      <td className="p-3">{ticket.subject}</td>

                      <td className="p-3">{ticket.priority}</td>

                      <td className="p-3">
                        {SLA_HOURS[ticket.priority] || 24} Hours
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${sla.color}`}
                        >
                          {sla.label}
                        </span>
                      </td>

                      <td className="p-3">
                        <select
                          value={ticket.status}
                          onChange={(e) =>
                            updateStatus(ticket._id, e.target.value)
                          }
                          className="rounded-lg border p-2"
                        >
                          <option>Open</option>
                          <option>In Progress</option>
                          <option>Resolved</option>
                          <option>Closed</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
