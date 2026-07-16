"use client";

import "@/styles/dashboard/roles-edit.css";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import roleApi from "@/lib/api/roleApi";

export default function EditRolePage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // 🔹 Load role hiện tại
  const fetchRole = async () => {
    try {
      setLoading(true);
      const res = await roleApi.get(id);

      const role = res.data?.data || res.data;
      setForm({
        name: role.name || "",
        description: role.description || "",
      });
    } catch (err) {
      console.error(err);
      setError("Cannot load role data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchRole();
  }, [id]);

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
      setSaving(true);
      await roleApi.update(id, form);
      router.push("/dashboard/roles");
    } catch (err) {
      console.error(err);
      setError("Update role failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="loading">Loading role...</p>;

  return (
    <div className="role-edit-page">
      <div className="page-header">
        <h1>Edit Role</h1>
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
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        {error && <p className="error">{error}</p>}

        <div className="form-actions">
          <button className="btn primary" disabled={saving}>
            {saving ? "Saving..." : "Update Role"}
          </button>
        </div>
      </form>
    </div>
  );
}
