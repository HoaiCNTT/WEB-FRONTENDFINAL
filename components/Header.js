'use client';

import Link from 'next/link';
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import CartDropdown from "./CartDropdown";
import { AUTH_EVENT } from "@/lib/authState";
import { logout } from "@/lib/auth";
import { useCart } from '../app/(main)/context/cartContext';
import SearchBox from "@/components/SearchBox"; // ✅ THÊM
import styles from '../styles/Header.module.css';

export default function Header({ background }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { cart } = useCart();
  const [user, setUser] = useState(null);
  const pathname = usePathname();
  
  const loadUser = () => {
    try {
      const u = localStorage.getItem("user");
      setUser(u ? JSON.parse(u) : null);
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
    setUser(null);
  };

  return (
    <header className={styles.header}>
      {/* Background */}
      <div className={styles.bgContainer}>
        <video className={styles.bgVideo} autoPlay loop muted playsInline>
          <source src="/videos/header-bg.mp4" type="video/mp4" />
        </video>
        <div className={styles.bgOverlay} />
      </div>

      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          <img src="/images/logo.png" alt="FastFood Logo" className={styles.logoImg} />
          <div className={styles.sloganWrapper}>
            <span className={styles.logoText}>FastFood</span>
            <span className={styles.slogan}>Vị ngon trên từng ngón tay</span>
          </div>
        </Link>
        <nav className={styles.nav}>
          <Link href="/categories" className={styles.navLink}>Danh mục</Link>
          <Link href="/products" className={styles.navLink}>Sản phẩm</Link>
          <Link href="/combos" className={styles.navLink}>Combos</Link>
          <Link href="/promotions" className={styles.navLink}>Khuyến mãi</Link>
          <Link href="/vouchers" className={styles.navLink}>Mã giảm giá</Link>
          <Link href="/gioi-thieu" className={styles.navLink}>Giới thiệu</Link>
        </nav>

        <div className={styles.actions}>
          {/* ✅ SEARCH NÂNG CAO */}
          <SearchBox />
          {/* Cart */}
          <div className="relative">
            <button onClick={() => setCartOpen(!cartOpen)} className={styles.cartButton}>
              🛒
              {cart.length > 0 && (
                <span className={styles.cartBadge}>{cart.length}</span>
              )}
            </button>
            {cartOpen && <CartDropdown />}
          </div>
          {/* Auth */}
          {user ? (
            <>
            <div className={styles.userWrapper}>
              <Link href={`/user/profile`}>
                <img
                  src={user.avatar || "/images/users/default-avatar.png"}
                  alt={user.name}
                  className={styles.avatar}
                />
              </Link>
              <Link href={`/user/profile`} className={styles.userName}>
                Xin chào, <b>{user.name}</b>
              </Link>
            </div>
            <Link
              href={`/auth/register?redirect=${encodeURIComponent(pathname)}`} className={styles.navLink}>
              Đăng ký
            </Link>
            <button onClick={handleLogout} className={styles.logoutBtn}>
              Đăng xuất
            </button>
            </>
          ) : (
            <>
              <Link href={`/auth/login?redirect=${encodeURIComponent(pathname)}`} className={styles.navLink}>
                Đăng nhập
              </Link>
              <Link href={`/auth/register?redirect=${encodeURIComponent(pathname)}`} className={styles.navLink}>
                Đăng ký
              </Link>
            </>
          )}
          <button className={styles.mobileToggle} onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className={styles.mobileMenu}>
          <Link href="/categories" className={styles.navLink}>Danh mục</Link>
          <Link href="/products" className={styles.navLink}>Sản phẩm</Link>
          <Link href="/combos" className={styles.navLink}>Combos</Link>
          <Link href="/promotions" className={styles.navLink}>Khuyến mãi</Link>
          <Link href="/vouchers" className={styles.navLink}>Mã giảm giá</Link>
          <Link href="/gioi-thieu" className={styles.navLink}>Giới thiệu</Link>
        </nav>
      )}
    </header>
  );
}
