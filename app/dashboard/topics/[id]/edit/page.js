"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import topicApi from "@/lib/api/topicApi";
import "@/styles/dashboard/TopicsForm.css";

export default function EditTopicPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({ name: "", slug: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchTopic = async () => {
      const res = await topicApi.get(id);
      const data = res.data?.data || res.data;
      setForm({ name: data.name, slug: data.slug });
      setLoading(false);
    };
    fetchTopic();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await topicApi.update(id, form);
      alert("Topic updated ✅");
      router.push("/dashboard/topics");
    } catch {
      alert("Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="ff-loading">Loading...</p>;

  return (
    <div className="ff-form-container">
      <h1 className="ff-form-title">✏️ Edit Topic</h1>

      <form onSubmit={handleSubmit} className="ff-form">
        <label>Name</label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="ff-input"
        />

        <label>Slug</label>
        <input
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          className="ff-input"
        />

        <div className="ff-actions">
          <button className="ff-btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Update"}
          </button>
          <button type="button" onClick={() => router.back()} className="ff-btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
