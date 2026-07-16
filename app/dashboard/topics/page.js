"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import topicApi from "@/lib/api/topicApi";
import "@/styles/dashboard/TopicsPage.css";

const PAGE_SIZE = 2;

export default function TopicsPage() {
  // DATA
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  // FILTER
  const [search, setSearch] = useState("");

  // PAGINATION
  const [page, setPage] = useState(1);

  /* ================= FETCH ================= */

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await topicApi.getAll();
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];

      setTopics(data);
    } catch (e) {
      console.error(e);
      setTopics([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ================= FILTER ================= */

  const filteredTopics = useMemo(() => {
    if (!search) return topics;

    return topics.filter((t) =>
      t.name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [topics, search]);

  /* ================= PAGINATION ================= */

  const totalPages = Math.ceil(filteredTopics.length / PAGE_SIZE);

  const paginatedTopics = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredTopics.slice(start, start + PAGE_SIZE);
  }, [filteredTopics, page]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  /* ================= ACTION ================= */

  const handleDelete = async (id) => {
    if (!confirm("Delete this topic?")) return;

    try {
      await topicApi.delete(id);
      setTopics((prev) => prev.filter((t) => t.id !== id));
    } catch (e) {
      alert("Delete failed");
    }
  };

  if (loading) return <div className="ff-loading">Loading topics...</div>;

  /* ================= RENDER ================= */

  return (
    <div className="ff-container">
      <div className="ff-wrapper">
        {/* ===== HEADER ===== */}
        <div className="ff-header">
          <h1 className="ff-title">📋 Topics</h1>

          <Link href="/dashboard/topics/create" className="ff-btn-create">
            + New Topic
          </Link>
        </div>

        {/* ===== FILTER ===== */}
        <div className="ff-filter-bar">
          <input
            className="ff-input"
            placeholder="🔍 Search topic name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* ===== TABLE ===== */}
        <div className="ff-table-card">
          <table className="ff-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Topic Name</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Created</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedTopics.length ? (
                paginatedTopics.map((t) => (
                  <tr key={t.id}>
                    <td className="ff-id">#{t.id}</td>

                    <td className="ff-title-cell">{t.name}</td>

                    <td className="ff-slug">{t.slug}</td>

                    <td>
                      <span
                        className={`ff-status-badge ${
                          t.status ? "active" : "inactive"
                        }`}
                      >
                        {t.status ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="ff-date">
                      {new Date(t.created_at).toLocaleDateString("vi-VN")}
                    </td>

                    <td className="ff-actions">
                      <Link
                        href={`/dashboard/topics/${t.id}/edit`}
                        className="ff-edit-link"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => handleDelete(t.id)}
                        className="ff-delete-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="ff-empty">
                    No topics found.
                  </td>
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
                className={`ff-page-btn ${
                  page === i + 1 ? "active" : ""
                }`}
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
