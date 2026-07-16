"use client";

import "@/styles/dashboard/categories.css";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import categoryApi from "@/lib/api/categoryApi";

export default function CategoriesPage() {
  // DATA
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // FILTER + SORT
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(""); // active | inactive
  const [sort, setSort] = useState(""); // name_asc | name_desc | updated_desc | updated_asc

  /* ================= FETCH ================= */
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await categoryApi.getAll();
      setCategories(res.data?.data || []);
    } catch (err) {
      console.error(err);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ================= FILTER + SORT ================= */
  const filteredCategories = useMemo(() => {
    let result = [...categories];

    // 🔍 SEARCH (name + slug)
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name?.toLowerCase().includes(q) ||
          c.slug?.toLowerCase().includes(q)
      );
    }

    // 🏷️ STATUS
    if (status === "active") {
      result = result.filter((c) => c.status === 1);
    }
    if (status === "inactive") {
      result = result.filter((c) => c.status === 0);
    }

    // ↕️ SORT
    switch (sort) {
      case "name_asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "name_desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;

      case "updated_desc":
        result.sort(
          (a, b) =>
            new Date(b.updated_at) - new Date(a.updated_at)
        );
        break;

      case "updated_asc":
        result.sort(
          (a, b) =>
            new Date(a.updated_at) - new Date(b.updated_at)
        );
        break;

      default:
        break;
    }

    return result;
  }, [categories, search, status, sort]);

  /* ================= ACTION ================= */
  const handleDelete = async (id) => {
    if (!confirm("Delete this category?")) return;
    await categoryApi.delete(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  if (loading) return <p className="loading">Loading...</p>;

  /* ================= RENDER ================= */
  return (
    <div className="categories-page">
      {/* ===== HEADER ===== */}
      <div className="page-header">
        <h1>Categories</h1>
        <Link href="/dashboard/categories/create" className="btn primary">
          + Create Category
        </Link>
      </div>

      {/* ===== FILTER BAR ===== */}
      <div className="filters">
        <input
          placeholder="🔍 Search category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="">Sort</option>
          <option value="name_asc">Name A → Z</option>
          <option value="name_desc">Name Z → A</option>
          <option value="updated_desc">Updated (Newest)</option>
          <option value="updated_asc">Updated (Oldest)</option>
        </select>
      </div>

      {/* ===== LIST ===== */}
      <div className="category-list">
        {filteredCategories.map((c) => (
          <div key={c.id} className="category-card">
            <div className="left">
              <div className="category-image">
                {c.image ? (
                  <img src={c.image} alt={c.name} />
                ) : (
                  <div className="image-placeholder">
                    No Image
                  </div>
                )}
              </div>

              <div className="info">
                <h3>{c.name}</h3>
                <p className="slug">{c.slug}</p>

                <div className="meta">
                  {c.parent && (
                    <span className="chip parent">
                      Parent: {c.parent.name}
                    </span>
                  )}

                  <span
                    className={`status ${
                      c.status ? "active" : "inactive"
                    }`}
                  >
                    {c.status ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>

            <div className="actions">
              <Link
                href={`/dashboard/categories/${c.id}/edit`}
                className="btn ghost"
              >
                Edit
              </Link>
              <button
                className="btn danger"
                onClick={() => handleDelete(c.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {!filteredCategories.length && (
          <div className="empty">No categories found</div>
        )}
      </div>
    </div>
  );
}
