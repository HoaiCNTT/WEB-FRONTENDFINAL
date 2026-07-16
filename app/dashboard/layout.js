"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import DashboardHeader from "@/components/DashboardHeader";
import DashboardSidebar from "@/components/DashboardSidebar";
import { getCurrentUser } from "@/lib/auth";

import styles from "../../styles/dashboard.module.css";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const user = getCurrentUser();

    // ❌ Chưa login hoặc không phải admin
    if (!user || !user.is_admin) {
      router.replace("/");
      return;
    }

    setChecking(false);
  }, [router]);

  // ⏳ Tránh flash UI dashboard
  if (checking) {
    return (
      <div className={styles.loading}>
        🔐 Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      {/* Header */}
      <header className={styles.header}>
        <DashboardHeader />
      </header>

      <div className={styles.body}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <DashboardSidebar />
        </aside>

        {/* Main content */}
        <main className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}
