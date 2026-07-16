'use client';

import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";
import styles from '../styles/Footer.module.css';
import Link from 'next/link';
import { useState } from "react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubscribe = (isAdmin = false) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      alert("Vui lòng nhập email!");
      return;
    }

    if (!emailRegex.test(email)) {
      alert("Email không đúng định dạng!");
      return;
    }
    const followers = JSON.parse(localStorage.getItem("followers")) || [];

    const isExist = followers.some((f) => f.email === email);
    if (isExist) {
      alert("Email này đã theo dõi rồi!");
      return;
    }

    // 🔹 Thêm follower mới
    const newFollower = {
      email,
      time: new Date().toLocaleString("vi-VN"),
    };

    const updatedFollowers = [...followers, newFollower];

    // 🔴 GHI VÀO localStorage (QUAN TRỌNG)
    localStorage.setItem("followers", JSON.stringify(updatedFollowers));

    // UI message
    setMessage(`🎉 Email ${email} đã theo dõi website`);
    setEmail("");
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>

        {/* Brand & Contact */}
        <div className={styles.brandSection}>
          <h2>FastFood</h2>
          <p>Vị ngon trên từng ngón tay – Phục vụ nhanh, chất lượng mỗi ngày</p>
          <p>📍 Địa chỉ: 123 FastStreet, City</p>
          <p>📞 Liên hệ: 0123 456 789</p>
          <p>✉️ support@fastfood.com</p>
          <p>⏰ Mở cửa từ 7:00 sáng đến 10:30 tối, tất cả các ngày trong tuần</p>
        </div>

        {/* Pages */}
        <div className={styles.pagesSection}>
          <h2>Pages</h2>
          <ul className={styles.links}>
            <li><Link href="/gioi-thieu">Giới thiệu</Link></li>
            <li><Link href="/chinh-sach-bao-mat">Chính sách bảo mật</Link></li>
            <li><Link href="/dieu-khoan-su-dung">Điều khoản sử dụng</Link></li>
            <li><Link href="/huong-dan-mua-hang">Hướng dẫn mua hàng</Link></li>
            <li><Link href="/phuong-thuc-thanh-toan">Phương thức thanh toán</Link></li>
            <li><Link href="/chinh-sach-van-chuyen">Chính sách vận chuyển</Link></li>
            <li><Link href="/lien-he">Liên hệ</Link></li>
          </ul>
        </div>

        {/* Info */}
        <div className={styles.infoSection}>
          <h2>Info & Support</h2>
          <ul className={styles.links}>
            <li><Link href="/khieu-nai">Khiếu nại</Link></li>
            <li><Link href="/huong-dan-bao-hanh">Hướng dẫn bảo hành</Link></li>
            <li><Link href="/faq">FAQ / Q&A</Link></li>
            <li><Link href="/ho-tro">Support</Link></li>
          </ul>
        </div>

        {/* Subscribe */}
        <div className={styles.subscribeSection}>
          <h2>Subscribe & Follow</h2>

          <div className={styles.subscribeForm}>
            <input
              type="email"
              placeholder="Nhập email của bạn"
              className={styles.subscribeInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button
              className={styles.subscribeButton}
              onClick={() => handleSubscribe(false)}
            >
              Subscribe
            </button>
          </div>

          {message && (
            <p className={styles.subscribeMessage}>{message}</p>
          )}

          <div className={styles.social}>
            <a href="https://www.facebook.com/hoai.vo.817812" target="_blank" rel="noopener noreferrer">
              <FaFacebookF /> Facebook
            </a>
            <a href="#"><FaInstagram /> Instagram</a>
            <a href="#"><FaTwitter /> Twitter</a>
            <a href="https://www.youtube.com/@hoaivo7692" target="_blank" rel="noopener noreferrer">
              <FaYoutube /> Youtube
            </a>
          </div>
        </div>

        {/* Map */}
        <div className={styles.locationSection}>
          <h2>Our Location</h2>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18..."
            width="100%"
            height="120"
            style={{ border: 0, borderRadius: '8px' }}
            loading="lazy"
            title="Store Location"
          />
        </div>

      </div>

      <div className={styles.bottom}>
        © 2025 FastFood. All rights reserved.
      </div>
    </footer>
  );
}
