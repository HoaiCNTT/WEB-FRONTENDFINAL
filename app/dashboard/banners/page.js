"use client";

import { useEffect, useMemo, useState } from "react";
import bannerApi from "@/lib/api/bannerApi";
import Link from "next/link";
// Import dưới dạng CSS Module
import styles from "@/styles/dashboard/banner.module.css"; 

const PAGE_SIZE = 5;

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const fetchBanners = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await bannerApi.getAll();
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setBanners(list);
    } catch (err) {
      setError("Failed to fetch banners.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBanners(); }, []);

  const filteredBanners = useMemo(() => {
    let result = [...banners];
    if (search) {
      result = result.filter((b) => b.title?.toLowerCase().includes(search.toLowerCase()));
    }
    if (status !== "") {
      result = result.filter((b) => String(b.status) === status);
    }
    return result;
  }, [banners, search, status]);

  const totalPages = Math.ceil(filteredBanners.length / PAGE_SIZE);
  const paginatedBanners = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredBanners.slice(start, start + PAGE_SIZE);
  }, [filteredBanners, page]);

  useEffect(() => { setPage(1); }, [search, status]);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await bannerApi.delete(id);
      setBanners((prev) => prev.filter((b) => b.id !== id));
    } catch {
      alert("Failed to delete banner.");
    }
  };

  if (loading) return <div className="text-center py-10">Loading banners...</div>;

  return (
    <div className={styles.container}>
      {/* HEADER */}
      <div className={styles.header}>
        <h1 className={styles.title}>🖼️ Banners</h1>
        <Link href="/dashboard/banners/create" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          + Create Banner
        </Link>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {/* FILTER */}
      <div className={styles.filterBar}>
        <input
          type="text"
          placeholder="🔍 Search title..."
          className={styles.inputSearch}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select 
          className={styles.selectStatus}
          value={status} 
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All status</option>
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>
      </div>

      {/* TABLE */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Image</th>
              <th>Link</th>
              <th>Order</th>
              <th>Status</th>
              <th style={{ textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedBanners.length ? (
              paginatedBanners.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td style={{ fontWeight: "500" }}>{b.title}</td>
                  <td>
                    {b.image ? (
                      <img src={b.image} alt="" className={styles.bannerImg} />
                    ) : "—"}
                  </td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {b.link || "—"}
                  </td>
                  <td>{b.sort_order ?? 0}</td>
                  <td>
                    <span className={`${styles.statusPill} ${b.status == 1 ? styles.active : styles.inactive}`}>
                      {b.status == 1 ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
                      <Link href={`/dashboard/banners/${b.id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                      <button onClick={() => handleDelete(b.id)} className="text-red-600 hover:underline">Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: "center", padding: "2rem", color: "#999" }}>No banners found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`${styles.pageBtn} ${page === i + 1 ? styles.pageBtnActive : ""}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}