"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import userApi from "@/lib/api/userApi";
import roleApi from "@/lib/api/roleApi";
import userRoleApi from "@/lib/api/userRoleApi";
import styles from "../../../../styles/dashboard/user-role-create.module.css";

export default function CreateUserRolePage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);

  const [userId, setUserId] = useState("");
  const [roleId, setRoleId] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // FETCH USERS + ROLES
  // =========================
  const fetchData = async () => {
    setLoading(true);
    try {
      const [userRes, roleRes] = await Promise.all([
        userApi.getAll(),
        roleApi.getAll(),
      ]);

      setUsers(userRes.data?.data || []);
      setRoles(roleRes.data?.data || []);
    } catch (e) {
      console.error(e);
      setError("Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =========================
  // SUBMIT
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId || !roleId) {
      setError("Vui lòng chọn user và role");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await userRoleApi.create({
        user_id: userId,
        role_id: roleId,
      });

      router.push("/dashboard/user-roles");
    } catch (e) {
      console.error(e);
      setError("Tạo user role thất bại (có thể đã tồn tại)");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Đang tải...</div>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Thêm User Role</h1>

      <form className={styles.card} onSubmit={handleSubmit}>
        {/* USER */}
        <div className={styles.field}>
          <label>User</label>
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          >
            <option value="">-- Chọn user --</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>

        {/* ROLE */}
        <div className={styles.field}>
          <label>Role</label>
          <select
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
          >
            <option value="">-- Chọn role --</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancel}
            onClick={() => router.back()}
          >
            Hủy
          </button>

          <button
            type="submit"
            className={styles.submit}
            disabled={submitting}
          >
            {submitting ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </form>
    </div>
  );
}
