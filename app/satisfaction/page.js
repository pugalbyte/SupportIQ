
"use client";

import { useState, useEffect } from "react";
import { Star, MessageSquare, ThumbsUp, TrendingUp } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function SatisfactionPage() {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({
    name: "",
    rating: "5",
    feedback: "",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // FETCH REVIEWS FROM DATABASE
  useEffect(() => {
    async function fetchReviews() {
      try {
        const response = await fetch(`${API_URL}/reviews`);

        if (!response.ok) {
          throw new Error("Failed to fetch reviews");
        }

        const data = await response.json();
        setReviews(data);
      } catch (error) {
        console.error("Review Fetch Error:", error);
        alert("Unable to load reviews. Please check backend.");
      } finally {
        setLoading(false);
      }
    }

    fetchReviews();
  }, []);

  const average = reviews.length
    ? (
        reviews.reduce((sum, r) => sum + r.rating, 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const positive = reviews.filter((r) => r.rating >= 4).length;
  const negative = reviews.filter((r) => r.rating <= 2).length;

  const satisfaction = reviews.length
    ? Math.round((positive / reviews.length) * 100)
    : 0;

  // ADD REVIEW TO DATABASE
  async function addReview(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          rating: Number(form.rating),
          feedback: form.feedback,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit review");
      }

      setReviews((previous) => [data, ...previous]);

      setForm({
        name: "",
        rating: "5",
        feedback: "",
      });

      alert("Customer review submitted successfully!");
    } catch (error) {
      console.error("Review Submit Error:", error);
      alert(error.message || "Unable to submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Customer Satisfaction</h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor customer ratings and feedback.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border bg-white p-5">
          <Star className="text-yellow-500" />
          <p className="mt-3 text-sm text-slate-500">Average Rating</p>
          <h2 className="mt-1 text-3xl font-bold">{average}/5</h2>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <TrendingUp className="text-green-600" />
          <p className="mt-3 text-sm text-slate-500">Satisfaction Score</p>
          <h2 className="mt-1 text-3xl font-bold">{satisfaction}%</h2>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <MessageSquare className="text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">Total Reviews</p>
          <h2 className="mt-1 text-3xl font-bold">{reviews.length}</h2>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <ThumbsUp className="text-purple-600" />
          <p className="mt-3 text-sm text-slate-500">Positive Reviews</p>
          <h2 className="mt-1 text-3xl font-bold">{positive}</h2>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">Customer Feedback Summary</h2>

        <div className="mt-5 space-y-4">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = reviews.filter(
              (r) => r.rating === rating
            ).length;

            const percentage = reviews.length
              ? Math.round((count / reviews.length) * 100)
              : 0;

            return (
              <div key={rating} className="flex items-center gap-3">
                <span className="w-12 text-sm font-medium">
                  {rating} ★
                </span>

                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-yellow-400"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-12 text-right text-sm text-slate-500">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={addReview}
        className="space-y-4 rounded-2xl border bg-white p-6"
      >
        <h2 className="text-lg font-bold">Add Customer Review</h2>

        <input
          required
          placeholder="Customer Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          className="w-full rounded-xl border p-3"
        />

        <select
          value={form.rating}
          onChange={(e) =>
            setForm({ ...form, rating: e.target.value })
          }
          className="w-full rounded-xl border p-3"
        >
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Good</option>
          <option value="3">3 - Average</option>
          <option value="2">2 - Poor</option>
          <option value="1">1 - Very Poor</option>
        </select>

        <textarea
          required
          placeholder="Write customer feedback..."
          value={form.feedback}
          onChange={(e) =>
            setForm({ ...form, feedback: e.target.value })
          }
          className="w-full rounded-xl border p-3"
          rows={3}
        />

        <button
          disabled={submitting}
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </form>

      <div className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">Recent Customer Reviews</h2>

        <div className="mt-4 space-y-4">
          {loading ? (
            <p className="text-sm text-slate-500">
              Loading reviews...
            </p>
          ) : reviews.length === 0 ? (
            <p className="text-sm text-slate-500">
              No customer reviews yet.
            </p>
          ) : (
            reviews.map((review) => (
              <div
                key={review._id}
                className="border-b pb-4 last:border-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{review.name}</p>
                  <span className="text-sm text-slate-500">
                    {new Date(review.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>

                <p className="mt-1 text-yellow-500">
                  {"★".repeat(review.rating)}
                  <span className="text-slate-300">
                    {"★".repeat(5 - review.rating)}
                  </span>
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  {review.feedback}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
