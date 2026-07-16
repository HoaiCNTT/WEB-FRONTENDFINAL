"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import styles from "@/styles/AdminFloatingBox.module.css";

export default function AdminFloatingBox() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    if (user?.is_admin) {
      setIsAdmin(true);
    }
  }, []);

  if (!isAdmin) return null;

  return (
    <div
      className={`${styles.adminFloatBox} ${
        collapsed ? styles.collapsed : ""
      }`}
    >
      {/* Nút thu gọn / mở rộng */}
      <button
        className={styles.collapseBtn}
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? "Mở quản trị" : "Thu gọn"}
      >
        {collapsed ? "<<<" : ">>>"}
      </button>

      {!collapsed && (
        <>
          <p className={styles.title}>🔐 Trang quản trị</p>
          <p className={styles.desc}>
            Bạn có muốn chuyển sang trang quản trị không?
          </p>

          <button
            onClick={() => router.push("/dashboard")}
            className={styles.adminBtn}
          >
            Vào Dashboard →
          </button>
        </>
      )}
    </div>
  );
}
