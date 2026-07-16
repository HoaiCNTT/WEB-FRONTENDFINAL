"use client";

import "../../../styles/dashboard/role.css";
import { useEffect, useState } from "react";
import Link from "next/link";
import roleApi from "@/lib/api/roleApi"; // API call cho role

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      // Fetch danh sách roles
      const res = await roleApi.getAll();
      const baseList = Array.isArray(res.data) ? res.data : res.data?.data || [];

      // render ngay
      setRoles(baseList);
    } catch (err) {
      console.error(err);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this role?")) return;
    await roleApi.delete(id);
    setRoles((prev) => prev.filter((role) => role.id !== id));
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="roles-page">
      <div className="page-header">
        <h1>Roles</h1>
        <Link href="/dashboard/roles/create" className="btn primary">
          + Add Role
        </Link>
      </div>

      <div className="role-list">
        {roles.map((role) => (
          <div key={role.id} className="role-card">
            <div className="top">
              <div>
                <h3>{role.name}</h3>
                <p className="description">{role.description}</p>
              </div>

              <div className="actions">
                <Link className="btn ghost" href={`/dashboard/roles/${role.id}/edit`}>
                  Edit
                </Link>
                <button className="btn danger" onClick={() => handleDelete(role.id)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
