"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import postApi from "@/lib/api/postApi";
import topicApi from "@/lib/api/topicApi";
import "@/styles/dashboard/PostsPage.css"; // Đảm bảo file CSS này nằm cùng thư mục hoặc đúng đường dẫn

const PAGE_SIZE = 10;

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [topicId, setTopicId] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [postsRes, topicsRes] = await Promise.all([
        postApi.getAll(),
        topicApi.getAll(),
      ]);
      const postsData = Array.isArray(postsRes.data) ? postsRes.data : postsRes.data?.data || [];
      const topicsData = Array.isArray(topicsRes.data) ? topicsRes.data : topicsRes.data?.data || [];
      setPosts(postsData);
      setTopics(topicsData);
    } catch (e) {
      console.error(e);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredPosts = useMemo(() => {
    let result = [...posts];
    if (search) result = result.filter((p) => p.title?.toLowerCase().includes(search.toLowerCase()));
    if (topicId) result = result.filter((p) => String(p.topic?.id) === topicId);
    if (status === "active") result = result.filter((p) => p.status === 1);
    if (status === "inactive") result = result.filter((p) => p.status === 0);
    return result;
  }, [posts, search, topicId, status]);

  const sortedPosts = useMemo(() => {
    let result = [...filteredPosts];
    switch (sort) {
      case "title_asc": result.sort((a, b) => a.title.localeCompare(b.title)); break;
      case "title_desc": result.sort((a, b) => b.title.localeCompare(a.title)); break;
      default: result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return result;
  }, [filteredPosts, sort]);

  const totalPages = Math.ceil(sortedPosts.length / PAGE_SIZE);
  const paginatedPosts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedPosts.slice(start, start + PAGE_SIZE);
  }, [sortedPosts, page]);

  useEffect(() => { setPage(1); }, [search, topicId, status, sort]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this post?")) return;
    try {
      await postApi.delete(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (e) { alert("Delete failed"); }
  };

  if (loading) return <div className="ff-loading">Preparing your menu...</div>;

  return (
    <div className="ff-container">
      <div className="ff-wrapper">
        {/* ===== HEADER ===== */}
        <div className="ff-header">
          <h1 className="ff-title">🍔 Yummy Posts</h1>
          <Link href="/dashboard/posts/create" className="ff-btn-create">
            + NEW RECIPE
          </Link>
        </div>

        {/* ===== FILTER BAR ===== */}
        <div className="ff-filter-bar">
          <div className="ff-input-group">
            <input
              placeholder="🔍 Search title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ff-input"
            />
          </div>
          <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className="ff-select">
            <option value="">All Categories</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="ff-select">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="ff-select">
            <option value="newest">Newest First</option>
            <option value="title_asc">Name A-Z</option>
            <option value="title_desc">Name Z-A</option>
          </select>
        </div>

        {/* ===== TABLE ===== */}
        <div className="ff-table-card">
          <table className="ff-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Dish Title</th>
                <th>Slug</th>
                <th>Topic_id</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPosts.length ? (
                paginatedPosts.map((p) => (
                  <tr key={p.id}>
                    <td className="ff-id">#{p.id}</td>
                    <td className="ff-title-cell">{p.title}</td>
                    <td className="ff-slug">{p.slug}</td>
                    <td>
                      <span className="ff-topic-tag">
                        {topics.find((t) => t.id === p.topic?.id)?.name || "—"}
                      </span>
                    </td>
                    <td>
                      <span className={`ff-status-badge ${p.status ? "active" : "inactive"}`}>
                        {p.status ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="ff-actions">
                      <Link href={`/dashboard/posts/${p.id}/edit`} className="ff-edit-link">Edit</Link>
                      <button onClick={() => handleDelete(p.id)} className="ff-delete-btn">Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="ff-empty">Kitchen is empty! No posts found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ===== PAGINATION ===== */}
        {totalPages > 1 && (
          <div className="ff-pagination">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`ff-page-btn ${page === i + 1 ? "active" : ""}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}