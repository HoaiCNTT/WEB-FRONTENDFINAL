"use client";

import "@/styles/dashboard/branches-edit.css";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import branchApi from "@/lib/api/branchApi";

export default function EditBranchPage() {
  const router = useRouter();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    status: 1,
  });

  const fetchBranch = async () => {
    try {
      const res = await branchApi.get(id);
      const data = res.data?.data;

      setForm({
        name: data.name || "",
        address: data.address || "",
        phone: data.phone || "",
        email: data.email || "",
        status: Number(data.status ?? 1),
      });
    } catch (err) {
      console.error(err);
      alert("Cannot load branch");
      router.push("/dashboard/branches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranch();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "status" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await branchApi.update(id, {
        ...form,
        status: Number(form.status),
        email: form.email?.trim() || null,
      });

      router.push("/dashboard/branches");
    } catch (err) {
      console.error(err);
      alert("Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="branch-edit-page">
      <div className="page-header">
        <h1>Edit Branch</h1>
        <Link href="/dashboard/branches" className="btn ghost">
          ← Back
        </Link>
      </div>

      <form className="branch-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Branch Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Address *</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Phone *</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value={1}>Hoạt động</option>
            <option value={0}>Tạm dừng</option>
          </select>
        </div>

        <div className="form-actions">
          <button className="btn primary" disabled={saving}>
            {saving ? "Saving..." : "Update Branch"}
          </button>
        </div>
      </form>
    </div>
  );
}
