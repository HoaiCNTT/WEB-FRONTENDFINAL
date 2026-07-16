"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import postApi from "@/lib/api/postApi";
import topicApi from "@/lib/api/topicApi";
import "@/styles/dashboard/PostsForm.css";

export default function CreatePostPage() {
  const router = useRouter();

  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    topic_id: "",
    content: "",
    status: 1,
  });

  // ===== FETCH TOPICS =====
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await topicApi.getAll();
        const data = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];
        setTopics(data);
      } catch (e) {
        console.error(e);
        setError("Failed to load topics");
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, []);

  // ===== HANDLE CHANGE =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // ===== AUTO SLUG =====
  const handleTitleChange = (e) => {
    const value = e.target.value;
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-"),
    }));
  };

  // ===== SUBMIT =====
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title || !form.topic_id) {
      alert("Title và Topic là bắt buộc");
      return;
    }

    try {
      setSaving(true);
      await postApi.create(form);
      alert("Post created successfully 🎉");
      router.push("/dashboard/posts");
    } catch (e) {
      console.error(e);
      alert("Failed to create post");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="ff-loading">Preparing editor...</div>;
  if (error) return <p className="ff-error">{error}</p>;

  return (
    <div className="ff-form-container">
      <h1 className="ff-form-title">📝 Create New Post</h1>

      <form onSubmit={handleSubmit} className="ff-form">
        {/* TITLE */}
        <div className="ff-field">
          <label>Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleTitleChange}
            placeholder="Enter post title"
            className="ff-input"
          />
        </div>

        {/* SLUG */}
        <div className="ff-field">
          <label>Slug</label>
          <input
            name="slug"
            value={form.slug}
            onChange={handleChange}
            className="ff-input"
          />
        </div>

        {/* TOPIC */}
        <div className="ff-field">
          <label>Topic *</label>
          <select
            name="topic_id"
            value={form.topic_id}
            onChange={handleChange}
            className="ff-select"
          >
            <option value="">-- Select topic --</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        {/* STATUS */}
        <div className="ff-field">
          <label>Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="ff-select"
          >
            <option value={1}>Active</option>
            <option value={0}>Inactive</option>
          </select>
        </div>

        {/* CONTENT */}
        <div className="ff-field">
          <label>Content</label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            rows={6}
            placeholder="Write something delicious..."
            className="ff-textarea"
          />
        </div>

        {/* ACTIONS */}
        <div className="ff-actions">
          <button
            type="submit"
            disabled={saving}
            className="ff-btn-primary"
          >
            {saving ? "Saving..." : "Create Post"}
          </button>

          <button
            type="button"
            onClick={() => router.back()}
            className="ff-btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
