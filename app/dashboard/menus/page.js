"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import menuApi from "@/lib/api/menuApi";
import "@/styles/dashboard/MenusPage.css";

const PAGE_SIZE = 5;

export default function MenusPage() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);

  // filter
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  // pagination
  const [page, setPage] = useState(1);

  /* ================= FETCH ================= */
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await menuApi.getAll();
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];
      setMenus(data);
    } catch (e) {
      console.error(e);
      setMenus([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ================= FILTER ================= */
  const filteredMenus = useMemo(() => {
    let result = [...menus];

    if (search) {
      result = result.filter((m) =>
        m.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (status !== "") {
      result = result.filter((m) => String(m.status) === status);
    }

    return result;
  }, [menus, search, status]);

  /* ================= PAGINATION ================= */
  const totalPages = Math.ceil(filteredMenus.length / PAGE_SIZE);

  const paginatedMenus = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredMenus.slice(start, start + PAGE_SIZE);
  }, [filteredMenus, page]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  /* ================= ACTION ================= */
  const handleDelete = async (id) => {
    if (!confirm("Delete this menu?")) return;

    try {
      await menuApi.delete(id);
      setMenus((prev) => prev.filter((m) => m.id !== id));
    } catch {
      alert("Delete failed");
    }
  };

  if (loading) return <div className="ff-loading">Loading menus...</div>;

  /* ================= RENDER ================= */
  return (
    <div className="ff-container">
      <div className="ff-wrapper">

        {/* HEADER */}
        <div className="ff-header">
          <h1 className="ff-title">📌 Menus</h1>
          <Link href="/dashboard/menus/create" className="ff-btn-create">
            + New Menu
          </Link>
        </div>

        {/* FILTER */}
        <div className="ff-filter-bar">
          <input
            className="ff-input"
            placeholder="🔍 Search title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="ff-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="ff-table-card">
          <table className="ff-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Slug</th>
                <th>Parent</th>
                <th>Link</th>
                <th>Order</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedMenus.length ? (
                paginatedMenus.map((m) => (
                  <tr key={m.id}>
                    <td className="ff-id">#{m.id}</td>
                    <td>{m.title}</td>
                    <td>{m.slug}</td>
                    <td>{m.parent_id || "—"}</td>
                    <td className="ff-link">{m.link || "—"}</td>
                    <td>{m.sort_order}</td>
                    <td>
                      <span className={`ff-status ${m.status ? "active" : "inactive"}`}>
                        {m.status ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="ff-actions">
                      <Link
                        href={`/dashboard/menus/${m.id}/edit`}
                        className="ff-edit-link"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="ff-delete-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="ff-empty">
                    No menus found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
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
