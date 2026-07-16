"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import feedbackApi from "@/lib/api/feedbackApi";

const FEEDBACK_STATUS = {
  PENDING: 1,
  RESOLVED: 0,
};

export default function CreateFeedbackPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    status: FEEDBACK_STATUS.PENDING,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "status" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    try {
      setLoading(true);
      setError(null);
      await feedbackApi.create(form);
      router.push("/dashboard/feedbacks");
    } catch (err) {
      console.error(err);
      setError("Failed to create feedback.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Create Feedback</h1>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block mb-1">Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full border p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1">Email</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className="w-full border p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1">Message</label>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            className="w-full border p-2"
            rows={5}
          />
        </div>

        <div>
          <label className="block mb-1">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full border p-2"
          >
            <option value={FEEDBACK_STATUS.PENDING}>Pending</option>
            <option value={FEEDBACK_STATUS.RESOLVED}>Resolved</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`btn btn-primary ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {loading ? "Creating..." : "Create Feedback"}
        </button>
      </form>
    </div>
  );
}
