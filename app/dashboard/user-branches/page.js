"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import userBranchApi from "@/lib/api/userBranchApi";
import styles from "../../../styles/dashboard/user-branches.module.css";

export default function UserBranchesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await userBranchApi.getAll();
      setItems(res.data?.data || []);
    } catch (e) {
      console.error(e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Xóa user branch này?")) return;
    try {
      await userBranchApi.delete(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      alert("Xóa thất bại");
    }
  };

  if (loading) return <div className={styles.loading}>Đang tải...</div>;

  return (
    <div className={styles.page}>
  <div className={styles.header}>
    <h1>Chi nhánh Người dùng</h1>
    <Link href="/dashboard/user-branches/create" className={styles.addBtn}>
      + Thêm
    </Link>
  </div>

  <div className={styles.list}>
    {items.map((it) => (
      <div key={it.id} className={styles.card}>
        <div>
          <h3>{it.user?.name}</h3>
          <p>{it.user?.email}</p>
          <p>
            Branch: <b>{it.branch?.name}</b>
          </p>
          <p>
            Role: <b>{it.role?.name || "—"}</b>
          </p>
        </div>

        <div className={styles.actions}>
          <Link href={`/dashboard/user-branches/${it.id}/edit`}>
            Sửa
          </Link>
          <button onClick={() => handleDelete(it.id)}>Xóa</button>
        </div>
      </div>
    ))}

    {!items.length && <div className={styles.empty}>Chưa có dữ liệu</div>}
  </div>
</div>

  );
}
