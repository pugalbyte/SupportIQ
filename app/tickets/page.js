
"use client";

import { useState, useEffect } from "react";
import { Search, Plus, X, Ticket, Sparkles, Trash2 } from "lucide-react";
import { classifyTicket } from "../../lib/aiClassifier";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const AI_API_URL =
  process.env.NEXT_PUBLIC_AI_API_URL || "http://localhost:5001/api";

function formatTicket(item) {
  return {
    ...item,
    id: item.ticketId,
    agent: item.assignedAgent,
  };
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [form, setForm] = useState({
    subject: "",
    customer: "",
  });

  const aiResult = classifyTicket(form.subject);

  // LOAD TICKETS FROM MONGODB
  async function fetchTickets() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/tickets`);

      if (!response.ok) {
        throw new Error("Unable to load tickets");
      }

      const data = await response.json();
      setTickets(data.map(formatTicket));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTickets();
  }, []);

  // CREATE TICKET USING PYTHON ML
  async function createTicket(e) {
    e.preventDefault();

    try {
      setAiLoading(true);

      // STEP 1: Get category from Python ML
      const aiResponse = await fetch(
        `${AI_API_URL}/ai/classify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subject: form.subject,
            description: form.subject,
          }),
        }
      );

      const mlResult = await aiResponse.json();

      if (!aiResponse.ok) {
        throw new Error(
          mlResult.message || "Python ML classification failed"
        );
      }

      // STEP 2: Get priority and agent from existing classifier
      const localResult = classifyTicket(form.subject);

      // STEP 3: Prepare ticket
      const newTicket = {
        ticketId: `TKT-${Date.now()}`,
        subject: form.subject,
        description: form.subject,
        customer: form.customer,
        category: mlResult.category,
        priority: localResult.priority,
        status: "Open",
        assignedAgent: localResult.agent || "Unassigned",
      };

      // STEP 4: Save ticket in MongoDB
      const response = await fetch(`${API_URL}/tickets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newTicket),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Ticket creation failed");
      }

      setTickets((previous) => [
        formatTicket(data),
        ...previous,
      ]);

      setForm({ subject: "", customer: "" });
      setShowForm(false);

      alert(
        `Ticket created successfully!\n\nAI Category: ${mlResult.category}\nConfidence: ${mlResult.confidence}%`
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setAiLoading(false);
    }
  }

  // UPDATE TICKET STATUS
  async function updateStatus(id, status) {
    const ticket = tickets.find((item) => item.id === id);

    try {
      const response = await fetch(
        `${API_URL}/tickets/${ticket._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Ticket update failed");
      }

      setTickets((previous) =>
        previous.map((item) =>
          item.id === id ? formatTicket(data.ticket) : item
        )
      );
    } catch (err) {
      alert(err.message);
      fetchTickets();
    }
  }

  // DELETE TICKET
  async function deleteTicket(id) {
    const ticket = tickets.find((item) => item.id === id);

    if (!window.confirm(`Delete ${ticket.id}?`)) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/tickets/${ticket._id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Ticket deletion failed");
      }

      setTickets((previous) =>
        previous.filter((item) => item.id !== id)
      );

      alert("Ticket deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  }

  // SEARCH AND FILTER
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
      ticket.customer.toLowerCase().includes(search.toLowerCase()) ||
      ticket.id.toLowerCase().includes(search.toLowerCase());

    return (
      matchesSearch &&
      (filter === "All" || ticket.status === filter)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Ticket Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track customer support tickets.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} /> Create Ticket
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex justify-between">
            <h2 className="text-lg font-bold">Create New Ticket</h2>
            <button onClick={() => setShowForm(false)}>
              <X />
            </button>
          </div>

          <form onSubmit={createTicket} className="grid gap-4 sm:grid-cols-2">
            <input
              required
              placeholder="Ticket Subject / Issue Description"
              value={form.subject}
              onChange={(e) =>
                setForm({ ...form, subject: e.target.value })
              }
              className="rounded-xl border p-3 outline-blue-500 sm:col-span-2"
            />

            <input
              required
              placeholder="Customer Name"
              value={form.customer}
              onChange={(e) =>
                setForm({ ...form, customer: e.target.value })
              }
              className="rounded-xl border p-3 outline-blue-500 sm:col-span-2"
            />

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 sm:col-span-2">
              <div className="mb-3 flex items-center gap-2 font-semibold text-blue-700">
                <Sparkles size={18} /> AI Ticket Classification
              </div>

              <p className="text-sm text-slate-600">
                Category: <b>Python ML (detected when creating)</b>
              </p>

              <p className="text-sm text-slate-600">
                Priority: <b>{aiResult.priority}</b>
              </p>

              <p className="text-sm text-slate-600">
                Assigned Agent: <b>{aiResult.agent}</b>
              </p>

              <p className="mt-2 text-xs text-blue-700">
                Python ML will detect the ticket category automatically.
              </p>
            </div>

            <button
              type="submit"
              disabled={aiLoading}
              className="rounded-xl bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 sm:col-span-2"
            >
              {aiLoading ? "AI Processing..." : "Create Ticket"}
            </button>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-3 rounded-2xl border bg-white p-4">
        <div className="flex flex-1 items-center gap-2 rounded-xl bg-slate-100 px-4">
          <Search size={18} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets..."
            className="w-full bg-transparent p-3 text-sm outline-none"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border px-4 py-3 text-sm"
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
          <option>Closed</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white">
        <div className="flex items-center gap-2 border-b p-5">
          <Ticket className="text-blue-600" />
          <h2 className="font-bold">
            All Tickets ({filteredTickets.length})
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center">Loading tickets...</p>
        ) : error ? (
          <div className="p-8 text-center text-red-600">
            {error}
            <button
              onClick={fetchTickets}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Ticket ID</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Agent</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket._id} className="border-t">
                    <td className="p-4 font-medium text-blue-600">
                      {ticket.id}
                    </td>
                    <td className="p-4">{ticket.subject}</td>
                    <td className="p-4">{ticket.customer}</td>
                    <td className="p-4">{ticket.category}</td>
                    <td className="p-4">{ticket.priority}</td>
                    <td className="p-4">{ticket.agent}</td>
                    <td className="p-4">
                      <select
                        value={ticket.status}
                        onChange={(e) =>
                          updateStatus(ticket.id, e.target.value)
                        }
                        className="rounded-lg border p-2 text-xs"
                      >
                        <option>Open</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                        <option>Closed</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => deleteTicket(ticket.id)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        title="Delete ticket"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredTickets.length === 0 && (
                  <tr>
                    <td colSpan="8" className="p-8 text-center text-slate-500">
                      No tickets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
