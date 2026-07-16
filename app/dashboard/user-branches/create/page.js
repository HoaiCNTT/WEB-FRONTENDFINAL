"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

import userApi from "@/lib/api/userApi";
import branchApi from "@/lib/api/branchApi";
import roleApi from "@/lib/api/roleApi";
import userBranchApi from "@/lib/api/userBranchApi";

import styles from "../../../../styles/dashboard/user-branch-edit.module.css";

export default function EditUserBranchPage() {
  const router = useRouter();
  const { id } = useParams();

  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [roles, setRoles] = useState([]);

  const [userId, setUserId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [roleId, setRoleId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [u, b, r, ub] = await Promise.all([
          userApi.getAll(),
          branchApi.getAll(),
          roleApi.getAll(),
          userBranchApi.getById(id),
        ]);

        setUsers(u.data?.data || []);
        setBranches(b.data?.data || []);
        setRoles(r.data?.data || []);

        const data = ub.data?.data;
        setUserId(data?.user_id || "");
        setBranchId(data?.branch_id || "");
        setRoleId(data?.role_id || "");
      } catch (e) {
        console.error(e);
        setError("Không thể tải dữ liệu");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    if (!userId || !branchId) {
      setError("User và Branch là bắt buộc");
      return;
    }

    try {
      await userBranchApi.update(id, {
        user_id: userId,
        branch_id: branchId,
        role_id: roleId || null,
      });
      router.push("/dashboard/user-branches");
    } catch {
      setError("Cập nhật thất bại (có thể trùng dữ liệu)");
    }
  };

  if (loading) return <div className={styles.loading}>Đang tải...</div>;

  return (
    <div className={styles.page}>
      <h1>Sửa User Branch</h1>

      <form className={styles.card} onSubmit={submit}>
        <select
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className={styles.select}
        >
          <option value="">-- User --</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>

        <select
          value={branchId}
          onChange={(e) => setBranchId(e.target.value)}
          className={styles.select}
        >
          <option value="">-- Branch --</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          value={roleId || ""}
          onChange={(e) => setRoleId(e.target.value)}
          className={styles.select}
        >
          <option value="">-- Role (optional) --</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.actions}>
          <button type="submit" className={styles.saveBtn}>
            Lưu thay đổi
          </button>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={() => router.back()}
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
}
