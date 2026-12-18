
"use client";

import { useEffect, useState } from "react";
import {
  Search,
  User,
  Ticket,
  Clock,
  CheckCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function CustomersPage() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await fetch(`${API_URL}/tickets`);

        if (!response.ok) {
          throw new Error("Unable to load customer history");
        }

        const data = await response.json();
        setTickets(data);

        const firstCustomer = data.find((ticket) => ticket.customer)?.customer;
        if (firstCustomer) setSelected(firstCustomer);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTickets();
  }, []);

  const customers = [
    ...new Set(
      tickets.map((ticket) => ticket.customer).filter(Boolean)
    ),
  ];

  const filteredCustomers = customers.filter((customer) =>
    customer.toLowerCase().includes(search.toLowerCase())
  );

  const customerTickets = tickets.filter(
    (ticket) => ticket.customer === selected
  );

  const resolved = customerTickets.filter(
    (ticket) =>
      ticket.status === "Resolved" || ticket.status === "Closed"
  ).length;

  if (loading) {
    return <p className="p-6">Loading customer history...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-500">{error}</p>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-gray-800">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Customer Ticket History</h1>
        <p className="mt-1 text-sm text-gray-500">
          View customer details and their previous support tickets.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Customers</h2>

          <div className="mb-4 flex items-center gap-2 rounded-lg border px-3">
            <Search size={18} className="text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="w-full py-2 text-sm outline-none"
            />
          </div>

          <div className="space-y-2">
            {filteredCustomers.map((customer) => {
              const count = tickets.filter(
                (ticket) => ticket.customer === customer
              ).length;

              return (
                <button
                  key={customer}
                  onClick={() => setSelected(customer)}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    selected === customer
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-100 hover:bg-gray-50"
                  }`}
                >
                  <p className="font-semibold">{customer}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {count} tickets
                  </p>
                </button>
              );
            })}

            {filteredCustomers.length === 0 && (
              <p className="py-5 text-center text-sm text-gray-500">
                No customers found.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          {selected ? (
            <>
              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                    <User size={25} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">{selected}</h2>
                    <p className="text-sm text-gray-500">Customer Profile</p>
                  </div>
                </div>

                <p className="text-sm text-gray-500">
                  Email and phone details are not available in the current ticket database.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Ticket size={19} />
                    <span className="text-sm">Total Tickets</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {customerTickets.length}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle size={19} />
                    <span className="text-sm">Resolved Tickets</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold">{resolved}</p>
                </div>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold">
                  Previous Ticket History
                </h2>

                <div className="space-y-4">
                  {customerTickets.map((ticket) => (
                    <div
                      key={ticket._id}
                      className="rounded-lg border p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-blue-600">
                            {ticket.ticketId}
                          </p>
                          <h3 className="mt-1 font-semibold">
                            {ticket.subject}
                          </h3>
                        </div>

                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                          ticket.status === "Resolved" || ticket.status === "Closed"
                            ? "bg-green-100 text-green-700"
                            : ticket.status === "Open"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {ticket.status}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                        <span>Category: {ticket.category}</span>
                        <span>Priority: {ticket.priority}</span>
                        <span>
                          Agent: {ticket.assignedAgent || "Unassigned"}
                        </span>
                      </div>

                      <div className="mt-3 flex items-start gap-2 rounded-lg bg-gray-50 p-3">
                        {ticket.status === "Resolved" || ticket.status === "Closed" ? (
                          <CheckCircle size={16} className="mt-0.5 text-green-600" />
                        ) : (
                          <Clock size={16} className="mt-0.5 text-orange-500" />
                        )}
                        <div>
                          <p className="text-xs font-semibold">
                            Ticket Description
                          </p>
                          <p className="mt-1 text-sm text-gray-600">
                            {ticket.description || "No description available."}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border bg-white p-6 text-center text-gray-500">
              No customer records available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
