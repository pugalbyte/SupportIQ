
"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  TrendingUp,
  Clock,
  Star,
  CheckCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const COLORS = ["#2563eb", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444"];

export default function AnalyticsPage() {
  const [tickets, setTickets] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const ticketResponse = await fetch(`${API_URL}/tickets`);

        if (!ticketResponse.ok) {
          throw new Error("Unable to load ticket data");
        }

        const ticketData = await ticketResponse.json();
        setTickets(ticketData);

        try {
          const reviewResponse = await fetch(`${API_URL}/reviews`);

          if (reviewResponse.ok) {
            const reviewData = await reviewResponse.json();
            setReviews(reviewData);
          }
        } catch (reviewError) {
          console.error("Review Error:", reviewError);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, []);

  const total = tickets.length;

  const resolved = tickets.filter(
    (ticket) =>
      ticket.status === "Resolved" || ticket.status === "Closed"
  ).length;

  const resolutionRate =
    total === 0 ? 0 : Math.round((resolved / total) * 100);

  const active = total - resolved;

  const statusData = [
    { name: "Open", count: tickets.filter(t => t.status === "Open").length },
    { name: "In Progress", count: tickets.filter(t => t.status === "In Progress").length },
    { name: "Resolved", count: tickets.filter(t => t.status === "Resolved").length },
    { name: "Closed", count: tickets.filter(t => t.status === "Closed").length },
  ];

  const categoryCounts = tickets.reduce((result, ticket) => {
    const category = ticket.category || "General";
    result[category] = (result[category] || 0) + 1;
    return result;
  }, {});

  const categoryData = Object.entries(categoryCounts).map(
    ([name, value]) => ({ name, value })
  );

  const averageRating =
    reviews.length === 0
      ? "N/A"
      : (
          reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        ).toFixed(1);

  const positiveReviews = reviews.filter(
    (review) => review.rating >= 4
  ).length;

  const satisfactionRate =
    reviews.length === 0
      ? 0
      : Math.round((positiveReviews / reviews.length) * 100);

  if (loading) {
    return <p className="p-6">Loading analytics...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-500">{error}</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Support Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Analyze ticket trends and customer support performance.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border bg-white p-5">
          <TrendingUp className="text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">Resolution Rate</p>
          <h2 className="mt-1 text-3xl font-bold">{resolutionRate}%</h2>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <Clock className="text-purple-600" />
          <p className="mt-3 text-sm text-slate-500">Avg. Response Time</p>
          <h2 className="mt-1 text-3xl font-bold">N/A</h2>
          <p className="mt-2 text-xs text-slate-500">
            Response time data not available
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <Star className="text-yellow-500" />
          <p className="mt-3 text-sm text-slate-500">
            Customer Satisfaction
          </p>
          <h2 className="mt-1 text-3xl font-bold">
            {averageRating === "N/A" ? "N/A" : `${averageRating}/5`}
          </h2>
          <p className="mt-2 text-xs text-slate-500">
            {satisfactionRate}% positive reviews ({reviews.length} reviews)
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <CheckCircle className="text-green-600" />
          <p className="mt-3 text-sm text-slate-500">Resolved Tickets</p>
          <h2 className="mt-1 text-3xl font-bold">{resolved}</h2>
          <p className="mt-2 text-xs text-slate-500">
            Total tickets: {total}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Ticket Status Overview</h2>
          <p className="mb-6 text-sm text-slate-500">
            Current ticket status from database
          </p>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Tickets" fill="#2563eb" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Ticket Categories</h2>
          <p className="mb-6 text-sm text-slate-500">
            Actual ticket distribution by category
          </p>

          <div className="h-80">
            {categoryData.length === 0 ? (
              <p className="text-slate-500">No category data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={105}
                    label
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">Performance Summary</h2>

        <div className="mt-5 space-y-5">
          {[
            { name: "Ticket Resolution", value: resolutionRate },
            {
              name: "Active Tickets",
              value: total === 0 ? 0 : Math.round((active / total) * 100),
            },
            { name: "Customer Satisfaction", value: satisfactionRate },
          ].map((item) => (
            <div key={item.name}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium">{item.name}</span>
                <span className="font-semibold">{item.value}%</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
