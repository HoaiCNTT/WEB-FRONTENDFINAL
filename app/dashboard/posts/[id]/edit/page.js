"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import postApi from "@/lib/api/postApi";
import topicApi from "@/lib/api/topicApi";
import "@/styles/dashboard/PostsForm.css";

export default function EditPostPage() {
  const { id } = useParams();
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

  // ===== FETCH POST + TOPICS =====
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, topicsRes] = await Promise.all([
          postApi.get(id),
          topicApi.getAll(),
        ]);

        const post =
          postRes.data?.data || postRes.data;

        const topicsData = Array.isArray(topicsRes.data)
          ? topicsRes.data
          : topicsRes.data?.data || [];

        setForm({
          title: post.title || "",
          slug: post.slug || "",
          topic_id: post.topic_id ? String(post.topic_id) : "",
          content: post.content || "",
          status: post.status ?? 1,
        });

        setTopics(topicsData);
      } catch (e) {
        console.error(e);
        setError("Failed to load post");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // ===== HANDLE CHANGE =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // ===== SAVE =====
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title || !form.topic_id) {
      alert("Title và Topic là bắt buộc");
      return;
    }

    try {
      setSaving(true);
      await postApi.update(id, {
        ...form,
        topic_id: Number(form.topic_id),
      });

      alert("Post updated successfully ✅");
      router.push("/dashboard/posts");
    } catch (e) {
      console.error(e);
      alert("Failed to update post");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="ff-loading">Loading editor...</div>;
  if (error) return <p className="ff-error">{error}</p>;

  return (
    <div className="ff-form-container">
      <h1 className="ff-form-title">
        ✏️ Edit Post #{id}
      </h1>

      <form onSubmit={handleSubmit} className="ff-form">
        {/* TITLE */}
        <div className="ff-field">
          <label>Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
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
            {saving ? "Saving..." : "Update Post"}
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
