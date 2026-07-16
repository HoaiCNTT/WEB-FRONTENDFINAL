"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "../../styles/dashboardHome.module.css";

const backgrounds = [
  "/dashboard/bg-1.jpg",
  "/dashboard/bg-2.jpg",
  "/dashboard/bg-3.jpg",
];

export default function DashboardHome() {
  const [index, setIndex] = useState(0);
  const [followers, setFollowers] = useState([]);
  const [shake, setShake] = useState(false);

  // Background slider
  useEffect(() => {
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % backgrounds.length),
      5000
    );
    return () => clearInterval(timer);
  }, []);

  // Load followers ban đầu
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("followers")) || [];
    setFollowers(data);
  }, []);

  // 🔴 Realtime update khi localStorage thay đổi
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === "followers") {
        const data = JSON.parse(e.newValue) || [];
        setFollowers(data);

        // rung chuông
        setShake(true);
        setTimeout(() => setShake(false), 800);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return (
    <div className={styles.wrapper}>
      {backgrounds.map((bg, i) => (
        <Image
          key={i}
          src={bg}
          alt=""
          fill
          className={`${styles.bg} ${i === index ? styles.show : ""}`}
          priority={i === index}
        />
      ))}

      <div className={styles.overlay}>
        <h1>Welcome to Admin Dashboard</h1>

        <div className={styles.notificationBox}>
          <h3 className={shake ? styles.shake : ""}>
            🔔 Thông báo mới ({followers.length})
          </h3>

          {followers.length === 0 ? (
            <p>Chưa có ai theo dõi website</p>
          ) : (
            <ul>
              {followers.slice(-3).reverse().map((item, i) => (
                <li key={i}>
                  👤 <strong>{item.email}</strong>
                  <br />
                  <span>⏰ {item.time}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
