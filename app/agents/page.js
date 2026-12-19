
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Search,
  TicketCheck,
  Clock,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

export default function AgentsPage() {
  const [agents, setAgents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAgents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/agents/performance`
      );

      if (!response.ok) {
        throw new Error("Unable to load agent data");
      }

      const data = await response.json();
      setAgents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const totalTickets = agents.reduce(
    (sum, agent) => sum + (agent.tickets || 0),
    0
  );

  const totalResolved = agents.reduce(
    (sum, agent) => sum + (agent.resolved || 0),
    0
  );

  const totalOpen = agents.reduce(
    (sum, agent) => sum + (agent.open || 0),
    0
  );

  const resolutionRate = totalTickets
    ? Math.round((totalResolved / totalTickets) * 100)
    : 0;

  const filteredAgents = agents.filter((agent) =>
    agent.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Agent Performance
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your support team's performance.
          </p>
        </div>

        <button
          onClick={fetchAgents}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="rounded-xl bg-white p-8 text-center text-slate-500">
          Loading agent performance...
        </p>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-6 text-red-600">
          {error}
          <button
            onClick={fetchAgents}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Agents"
              value={agents.length}
              icon={<Users size={22} />}
            />
            <StatCard
              title="Total Tickets"
              value={totalTickets}
              icon={<TicketCheck size={22} />}
            />
            <StatCard
              title="Resolved Tickets"
              value={totalResolved}
              icon={<TrendingUp size={22} />}
            />
            <StatCard
              title="Open Tickets"
              value={totalOpen}
              icon={<Clock size={22} />}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-slate-800">
                Team Resolution Rate
              </h2>
              <span className="text-xl font-bold text-blue-600">
                {resolutionRate}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600"
                style={{ width: `${resolutionRate}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-lg font-semibold text-slate-800">
                Support Agents
              </h2>

              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search agent..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full outline-none sm:w-48"
                />
              </div>
            </div>

            {filteredAgents.length === 0 ? (
              <p className="py-8 text-center text-slate-500">
                No agents found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b bg-slate-50 text-slate-500">
                      <th className="p-3">Agent Name</th>
                      <th className="p-3">Total Tickets</th>
                      <th className="p-3">Resolved</th>
                      <th className="p-3">Open</th>
                      <th className="p-3">Resolution Rate</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAgents.map((agent) => (
                      <tr
                        key={agent.name}
                        className="border-b last:border-0 hover:bg-slate-50"
                      >
                        <td className="p-3 font-medium text-slate-800">
                          {agent.name}
                        </td>
                        <td className="p-3">{agent.tickets}</td>
                        <td className="p-3 text-green-600">
                          {agent.resolved}
                        </td>
                        <td className="p-3 text-orange-600">
                          {agent.open}
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-blue-600">
                            {agent.resolutionRate}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-800">{value}</p>
    </div>
  );
}
