
"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Search,
  Plus,
  X,
  Edit,
  Trash2,
  FileText,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const initialArticles = [
  {
    title: "How to Reset Your Password",
    category: "Account",
    description: "Follow these steps to reset your account password.",
    content:
      "Open the login page, click Forgot Password, enter your registered email, and follow the reset link.",
  },
  {
    title: "Payment Failed Troubleshooting",
    category: "Payment",
    description: "Steps to resolve common payment failures.",
    content:
      "Check your bank balance, verify payment details, and retry the transaction. Contact support if the amount was deducted.",
  },
  {
    title: "How to Request a Refund",
    category: "Refund",
    description: "Learn how to submit a refund request.",
    content:
      "Contact customer support with your transaction ID and refund reason. The support team will review your request.",
  },
  {
    title: "Contact Customer Support",
    category: "General",
    description: "Find out how to contact our support team.",
    content:
      "You can contact our support team through the support ticket system or AI Assistant.",
  },
];

export default function KnowledgeBasePage() {
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    category: "General",
    description: "",
    content: "",
  });

  // LOAD ARTICLES FROM MONGODB
  useEffect(() => {
    async function loadArticles() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/articles`);

        if (!response.ok) {
          throw new Error("Unable to load articles");
        }

        let data = await response.json();

        // ADD FOUR SAMPLE ARTICLES ONLY IF DATABASE IS EMPTY
        if (data.length === 0) {
          const savedArticles = await Promise.all(
            initialArticles.map(async (article) => {
              const result = await fetch(`${API_URL}/articles`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(article),
              });

              if (!result.ok) {
                throw new Error("Unable to save sample articles");
              }

              return result.json();
            })
          );

          data = savedArticles;
        }

        setArticles(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
  }, []);

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      (article.description || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || article.category === category;

    return matchesSearch && matchesCategory;
  });

  // ADD OR UPDATE ARTICLE
  async function saveArticle(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.content.trim()) return;

    try {
      setError("");

      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing
          ? `${API_URL}/articles/${editingId}`
          : `${API_URL}/articles`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to save article");
      }

      const savedArticle = await response.json();

      if (isEditing) {
        setArticles((previous) =>
          previous.map((article) =>
            article._id === editingId ? savedArticle : article
          )
        );
      } else {
        setArticles((previous) => [savedArticle, ...previous]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
      alert(err.message);
    }
  }

  function resetForm() {
    setForm({
      title: "",
      category: "General",
      description: "",
      content: "",
    });

    setEditingId(null);
    setShowForm(false);
  }

  // EDIT ARTICLE
  function editArticle(article) {
    setForm({
      title: article.title,
      category: article.category,
      description: article.description || "",
      content: article.content,
    });

    setEditingId(article._id);
    setSelectedArticle(null);
    setShowForm(true);
  }

  // DELETE ARTICLE
  async function deleteArticle(id) {
    if (!confirm("Are you sure you want to delete this article?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/articles/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete article");
      }

      setArticles((previous) =>
        previous.filter((article) => article._id !== id)
      );

      setSelectedArticle(null);
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-gray-800">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Knowledge Base</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage helpful articles for customer support.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingId(null);
            setForm({
              title: "",
              category: "General",
              description: "",
              content: "",
            });
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Article
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <BookOpen className="text-blue-600" size={24} />
          <p className="mt-3 text-sm text-gray-500">Total Articles</p>
          <h2 className="mt-1 text-2xl font-bold">{articles.length}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <FileText className="text-green-600" size={24} />
          <p className="mt-3 text-sm text-gray-500">Categories</p>
          <h2 className="mt-1 text-2xl font-bold">
            {new Set(articles.map((a) => a.category)).size}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <Search className="text-purple-600" size={24} />
          <p className="mt-3 text-sm text-gray-500">Search Results</p>
          <h2 className="mt-1 text-2xl font-bold">
            {filteredArticles.length}
          </h2>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-lg border bg-white px-3">
          <Search size={18} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border bg-white px-4 py-3 text-sm outline-none"
        >
          <option>All</option>
          <option>Account</option>
          <option>Payment</option>
          <option>Refund</option>
          <option>General</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
          Loading articles...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredArticles.map((article) => (
              <div
                key={article._id}
                className="rounded-xl border bg-white p-5 shadow-sm"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                    {article.category}
                  </span>
                  <BookOpen size={20} className="text-blue-600" />
                </div>

                <h2 className="text-lg font-semibold">{article.title}</h2>
                <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                  {article.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
                  <button
                    onClick={() => setSelectedArticle(article)}
                    className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                  >
                    Read Article
                  </button>

                  <button
                    onClick={() => editArticle(article)}
                    className="rounded-lg border p-2 text-gray-600 hover:bg-gray-100"
                    title="Edit"
                  >
                    <Edit size={17} />
                  </button>

                  <button
                    onClick={() => deleteArticle(article._id)}
                    className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredArticles.length === 0 && (
            <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
              No articles found.
            </div>
          )}
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={saveArticle}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Article" : "Add New Article"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="Article title"
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
              />

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                className="w-full rounded-lg border p-3 text-sm outline-none"
              >
                <option>General</option>
                <option>Account</option>
                <option>Payment</option>
                <option>Refund</option>
              </select>

              <input
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Short description"
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
              />

              <textarea
                required
                rows={5}
                value={form.content}
                onChange={(e) =>
                  setForm({ ...form, content: e.target.value })
                }
                placeholder="Write article content..."
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
              />

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700"
              >
                {editingId ? "Update Article" : "Save Article"}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {selectedArticle.category}
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={22} />
              </button>
            </div>

            <h2 className="text-xl font-bold">
              {selectedArticle.title}
            </h2>
            <p className="mt-3 text-sm text-gray-500">
              {selectedArticle.description}
            </p>
            <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-gray-700">
              {selectedArticle.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
