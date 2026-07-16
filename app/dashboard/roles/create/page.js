"use client";

import "../../../../styles/dashboard/roles-create.css";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import roleApi from "@/lib/api/roleApi";

export default function CreateRolePage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Role name is required");
      return;
    }

    try {
      setLoading(true);
      await roleApi.create(form);
      router.push("/dashboard/roles");
    } catch (err) {
      console.error(err);
      setError("Create role failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="role-create-page">
      <div className="page-header">
        <h1>Create Role</h1>
        <Link href="/dashboard/roles" className="btn ghost">
          ← Back
        </Link>
      </div>

      <form className="role-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Role Name *</label>
          <input
            type="text"
            name="name"
            placeholder="admin, staff, shipper..."
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            placeholder="Role description..."
            value={form.description}
            onChange={handleChange}
          />
        </div>

        {error && <p className="error">{error}</p>}

        <div className="form-actions">
          <button className="btn primary" disabled={loading}>
            {loading ? "Saving..." : "Create Role"}
          </button>
        </div>
      </form>
    </div>
  );
}
