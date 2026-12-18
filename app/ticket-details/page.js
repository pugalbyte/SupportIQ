
"use client";

import { useEffect, useState } from "react";
import {
  Ticket,
  User,
  Clock,
  CheckCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function TicketDetailsPage() {
  const [tickets, setTickets] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await fetch(`${API_URL}/tickets`);

        if (!response.ok) {
          throw new Error("Unable to load tickets");
        }

        const data = await response.json();
        setTickets(data);

        if (data.length > 0) {
          setSelectedId(data[0]._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTickets();
  }, []);

  const ticket = tickets.find((item) => item._id === selectedId);

  async function updateStatus(newStatus) {
    if (!ticket) return;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tickets/${ticket._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setTickets((previous) =>
        previous.map((item) =>
          item._id === ticket._id
            ? { ...item, ...data.ticket }
            : item
        )
      );

      setMessage("Ticket status updated successfully!");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="p-6">Loading ticket details...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-500">{error}</p>;
  }

  if (!ticket) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold">Ticket Details</h1>
        <p className="mt-4 text-gray-500">No tickets available.</p>
      </div>
    );
  }

  const createdDate = ticket.createdAt
    ? new Date(ticket.createdAt).toLocaleDateString("en-IN")
    : "Not available";

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-gray-800">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Ticket Details</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage customer support ticket information.
        </p>
      </div>

      <div className="mb-6 rounded-xl border bg-white p-5">
        <label className="mb-2 block text-sm font-semibold">
          Select Ticket
        </label>

        <select
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value);
            setMessage("");
          }}
          className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
        >
          {tickets.map((item) => (
            <option key={item._id} value={item._id}>
              {item.ticketId} - {item.subject}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Ticket className="text-blue-600" />
                <span className="font-semibold text-blue-600">
                  {ticket.ticketId}
                </span>
              </div>

              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                {ticket.priority} Priority
              </span>
            </div>

            <h2 className="mt-4 text-xl font-bold">
              {ticket.subject}
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              {ticket.description || "No description available."}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t pt-5">
              <div>
                <p className="text-xs text-gray-500">Category</p>
                <p className="mt-1 font-medium">
                  {ticket.category || "General"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Created Date</p>
                <p className="mt-1 font-medium">{createdDate}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">
              Conversation History
            </h2>
            <p className="mt-3 text-sm text-gray-500">
              Conversation messages are not connected to the database yet.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold">Ticket Status</h2>

            <select
              value={ticket.status}
              disabled={saving}
              onChange={(e) => updateStatus(e.target.value)}
              className="w-full rounded-lg border p-3 text-sm outline-none disabled:opacity-50"
            >
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>

            <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
              {ticket.status === "Resolved" || ticket.status === "Closed" ? (
                <CheckCircle size={18} className="text-green-600" />
              ) : (
                <Clock size={18} className="text-orange-500" />
              )}
              Current status: {ticket.status}
            </div>

            {saving && (
              <p className="mt-3 text-sm text-blue-600">Saving...</p>
            )}

            {message && (
              <p className="mt-3 text-sm text-blue-600">{message}</p>
            )}
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <User className="text-blue-600" />
              <h2 className="font-semibold">Customer Information</h2>
            </div>

            <p className="font-semibold">
              {ticket.customer || "Not available"}
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Email: Not available
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Phone: Not available
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold">Assigned Agent</h2>

            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                <User size={22} />
              </div>
              <div>
                <p className="font-semibold">
                  {ticket.assignedAgent || "Unassigned"}
                </p>
                <p className="text-xs text-gray-500">Support Agent</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
