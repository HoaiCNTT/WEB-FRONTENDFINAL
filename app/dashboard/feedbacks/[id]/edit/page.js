"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import feedbackApi from "@/lib/api/feedbackApi";

const FEEDBACK_STATUS = {
  PENDING: 1,
  RESOLVED: 0,
};

export default function EditFeedbackPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await feedbackApi.get(id);
        setForm({
          name: res.data.name,
          email: res.data.email,
          message: res.data.message,
          status: Number(res.data.status),
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load feedback.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "status" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    try {
      setSaving(true);
      setError(null);
      await feedbackApi.update(id, form);
      router.push("/dashboard/feedbacks");
    } catch (err) {
      console.error(err);
      setError("Failed to update feedback.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!form) return <p>Feedback not found</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Feedback #{id}</h1>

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
          disabled={saving}
          className={`btn btn-primary ${saving ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {saving ? "Saving..." : "Update Feedback"}
        </button>
      </form>
    </div>
  );
}
