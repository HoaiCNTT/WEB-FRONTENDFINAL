"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import userApi from "@/lib/api/userApi";
import branchApi from "@/lib/api/branchApi";
import roleApi from "@/lib/api/roleApi";
import userBranchApi from "@/lib/api/userBranchApi";
import styles from "../../../../../styles/dashboard/user-branch-edit.module.css";

export default function EditUserBranchPage() {
  const { id } = useParams();
  const router = useRouter();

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
          userBranchApi.get(id),
        ]);

        setUsers(u.data?.data || []);
        setBranches(b.data?.data || []);
        setRoles(r.data?.data || []);

        const data = ub.data?.data;
        setUserId(data.user?.id?.toString() || "");
        setBranchId(data.branch?.id?.toString() || "");
        setRoleId(data.role?.id?.toString() || "");
      } catch {
        setError("Không thể tải dữ liệu");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await userBranchApi.update(id, {
        user_id: userId,
        branch_id: branchId,
        role_id: roleId || null,
      });
      router.push("/dashboard/user-branches");
    } catch {
      setError("Cập nhật thất bại");
    }
  };

  if (loading) return <div className={styles.loading}>Đang tải...</div>;

  return (
    <div className={styles.page}>
      <h1>Sửa User Branch</h1>

      <form className={styles.card} onSubmit={submit}>
  <select value={userId} onChange={(e) => setUserId(e.target.value)} className={styles.select}>
    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
  </select>

  <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className={styles.select}>
    {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
  </select>

  <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className={styles.select}>
    <option value="">-- Không role --</option>
    {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
  </select>

  {error && <div className={styles.error}>{error}</div>}

  <button type="submit" className={styles.buttonClass}>Lưu</button>
</form>

    </div>
  );
}
