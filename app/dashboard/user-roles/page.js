"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import userRoleApi from "@/lib/api/userRoleApi";
import styles from "../../../styles/dashboard/user-roles.module.css";

export default function UserRolesPage() {
  const [userRoles, setUserRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH USER ROLES
  // =========================
  const fetchUserRoles = async () => {
    setLoading(true);
    try {
      const res = await userRoleApi.getAll();
      const list = res.data?.data || [];
      setUserRoles(list);
    } catch (error) {
      console.error("Fetch user roles error:", error);
      setUserRoles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserRoles();
  }, []);

  // =========================
  // DELETE USER ROLE
  // =========================
  const handleDelete = async (id) => {
    if (!confirm("Delete this user role?")) return;

    try {
      await userRoleApi.delete(id);
      setUserRoles((prev) => prev.filter((ur) => ur.id !== id));
    } catch (error) {
      console.error("Delete error:", error);
      alert("Delete failed");
    }
  };

  if (loading) {
    return <div className={styles.loading}>Đang tải...</div>;
  }

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <div className={styles.header}>
        <h1>User Roles</h1>
        <Link href="/dashboard/user-roles/create" className={styles.addBtn}>
          + Thêm user role
        </Link>
      </div>

      {/* TABLE */}
      <div className={styles.list}>
  {userRoles.map((ur) => (
    <div key={ur.id} className={styles.card}>
      <div className={styles.info}>
        <h3 className={styles.name}>{ur.user?.name}</h3>
        <p className={styles.email}>{ur.user?.email}</p>

        <div className={styles.role}>
          Role: <span>{ur.role?.name}</span>
        </div>
      </div>

      <div className={styles.actions}>
        <Link
          href={`/dashboard/user-roles/${ur.id}/edit`}
          className={styles.edit}
        >
          Sửa
        </Link>

        <button
          className={styles.delete}
          onClick={() => handleDelete(ur.id)}
        >
          Xóa
        </button>
      </div>
    </div>
  ))}

  {!userRoles.length && (
    <div className={styles.empty}>Chưa có user role</div>
  )}
</div>

    </div>
  );
}
