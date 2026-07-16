"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import feedbackApi from "@/lib/api/feedbackApi";

const FEEDBACK_STATUS = {
  1: "Pending",
  0: "Resolved",
};

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await feedbackApi.getAll();
      setFeedbacks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to load feedbacks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this feedback?")) return;
    try {
      await feedbackApi.delete(id);
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete feedback.");
    }
  };

  if (loading) return <p className="p-4">Loading feedbacks...</p>;
  if (error) return <p className="p-4 text-red-600">{error}</p>;

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Feedbacks</h1>
        <Link href="/dashboard/feedbacks/create" className="btn btn-primary">
          + Create Feedback
        </Link>
      </div>

      {feedbacks.length === 0 ? (
        <p>No feedbacks found.</p>
      ) : (
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Email</th>
              <th className="p-2 border">Message</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks.map((f) => (
              <tr key={f.id} className="hover:bg-gray-50">
                <td className="p-2 border">{f.id}</td>
                <td className="p-2 border">{f.name}</td>
                <td className="p-2 border">{f.email}</td>
                <td className="p-2 border">{f.message}</td>
                <td className="p-2 border">
                  {FEEDBACK_STATUS[f.status] ?? "Unknown"}
                </td>
                <td className="p-2 border space-x-2">
                  <Link
                    href={`/dashboard/feedbacks/${f.id}/edit`}
                    className="text-blue-600 hover:underline"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(f.id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
