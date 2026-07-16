"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/auth";
import { AUTH_EVENT } from "@/lib/authState";
import { getCurrentUser } from "@/lib/auth"; // Giúp lấy thông tin người dùng từ localStorage
import styles from "../styles/dashboard.module.css"; // Đảm bảo bạn có file CSS cho header

export default function DashboardHeader() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const loadUser = () => {
    try {
      const u = getCurrentUser(); // Lấy thông tin người dùng từ localStorage
      setUser(u);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    loadUser();
    window.addEventListener(AUTH_EVENT, loadUser);
    return () => window.removeEventListener(AUTH_EVENT, loadUser);
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null); // Đảm bảo user được set về null sau khi logout
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Logo */}
        <Link href="/dashboard" className={styles.logo}>Dashboard</Link>

        {/* Navigation */}
        <nav className={styles.nav}>
          <Link href="/dashboard/overview" className={styles.navLink}>Tổng quan</Link>
          <Link href="/dashboard/products" className={styles.navLink}>Sản phẩm</Link>
          <Link href="/dashboard/orders" className={styles.navLink}>Đơn hàng</Link>
          <Link href="/dashboard/settings" className={styles.navLink}>Cài đặt</Link>
        </nav>

        {/* Actions */}
        <div className={styles.actions}>
          {/* User Info */}
          {user ? (
            <div className={styles.user}>
              <span>Xin chào, <b>{user.name}</b></span>
              <button onClick={handleLogout} className={styles.logoutBtn}>Đăng xuất</button>
            </div>
          ) : (
            <Link href="/auth/login" className={styles.navLink}>Đăng nhập</Link>
          )}

          {/* Mobile Menu Toggle */}
          <button className={styles.mobileToggle} onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <nav className={styles.mobileMenu}>
          <Link href="/dashboard/overview" className={styles.navLink}>Tổng quan</Link>
          <Link href="/dashboard/products" className={styles.navLink}>Sản phẩm</Link>
          <Link href="/dashboard/orders" className={styles.navLink}>Đơn hàng</Link>
          <Link href="/dashboard/settings" className={styles.navLink}>Cài đặt</Link>
        </nav>
      )}
    </header>
  );
}
