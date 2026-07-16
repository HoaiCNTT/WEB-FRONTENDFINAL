"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import topicApi from "@/lib/api/topicApi";
import "@/styles/dashboard/TopicsForm.css";

export default function CreateTopicPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);

  const handleNameChange = (e) => {
    const value = e.target.value;
    setName(value);
    setSlug(
      value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return alert("Name is required");

    try {
      setSaving(true);
      await topicApi.create({ name, slug });
      alert("Topic created 🎉");
      router.push("/dashboard/topics");
    } catch {
      alert("Create failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ff-form-container">
      <h1 className="ff-form-title">➕ Create Topic</h1>

      <form onSubmit={handleSubmit} className="ff-form">
        <label>Name *</label>
        <input value={name} onChange={handleNameChange} className="ff-input" />

        <label>Slug</label>
        <input value={slug} onChange={(e) => setSlug(e.target.value)} className="ff-input" />

        <div className="ff-actions">
          <button className="ff-btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Create"}
          </button>
          <button type="button" onClick={() => router.back()} className="ff-btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
