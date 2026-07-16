"use client";

import "@/styles/dashboard/branches-create.css";
import { useState } from "react";
import { useRouter } from "next/navigation";
import branchApi from "@/lib/api/branchApi";
import Link from "next/link";

export default function CreateBranchPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    status: 1,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await branchApi.create({
        ...form,
        status: Number(form.status),
      });

      router.push("/dashboard/branches");
    } catch (err) {
      console.error(err);
      alert("Create branch failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="branch-create-page">
      <div className="page-header">
        <h1>Create Branch</h1>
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
            placeholder="Ex: Chi nhánh Quận 1"
          />
        </div>

        <div className="form-group">
          <label>Address *</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            required
            placeholder="123 Nguyễn Huệ, Quận 1"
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
              placeholder="0909 000 000"
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="branch@email.com"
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
          <button className="btn primary" disabled={loading}>
            {loading ? "Saving..." : "Create Branch"}
          </button>
        </div>
      </form>
    </div>
  );
}
