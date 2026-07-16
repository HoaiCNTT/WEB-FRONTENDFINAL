"use client";

import "@/styles/dashboard/branches.css";
import { useEffect, useState } from "react";
import Link from "next/link";
import branchApi from "@/lib/api/branchApi";

function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${status === 1 ? "active" : "inactive"}`}>
      {status === 1 ? "Hoạt động" : "Tạm dừng"}
    </span>
  );
}

export default function BranchesPage() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const res = await branchApi.getAll();
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];
      setBranches(list);
    } catch (err) {
      console.error(err);
      setBranches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this branch?")) return;
    await branchApi.delete(id);
    setBranches((prev) => prev.filter((b) => b.id !== id));
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="branches-page">
      <div className="page-header">
        <h1>Branches</h1>
        <Link href="/dashboard/branches/create" className="btn primary">
          + Add Branch
        </Link>
      </div>

      <div className="branch-list">
        {branches.map((b) => (
          <div key={b.id} className="branch-card">
            <div className="top">
              <div className="info">
                <h3>{b.name}</h3>
                <StatusBadge status={b.status} />
              </div>

              <div className="actions">
                <Link
                  className="btn ghost"
                  href={`/dashboard/branches/${b.id}/edit`}
                >
                  Edit
                </Link>
                <button
                  className="btn danger"
                  onClick={() => handleDelete(b.id)}
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="branch-details">
              <div className="row">
                <span>📍 Address</span>
                <p>{b.address}</p>
              </div>

              <div className="row">
                <span>📞 Phone</span>
                <p>{b.phone}</p>
              </div>

              <div className="row">
                <span>✉️ Email</span>
                <p>{b.email || "—"}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
