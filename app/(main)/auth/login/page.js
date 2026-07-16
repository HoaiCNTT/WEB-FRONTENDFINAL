"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { login, isLoggedIn } from "@/lib/auth";
import styles from "@/styles/(main)/login.module.css";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [form, setForm] = useState({ login: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ Đã login thì không cho vào login page
  useEffect(() => {
    if (isLoggedIn()) {
      router.replace(redirect);
    }
  }, [redirect, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await login(form.login, form.password);
    
    setLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    router.replace(redirect);
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h1>Đăng nhập</h1>

        {error && <p className={styles.error}>{error}</p>}

        <input
          placeholder="Email hoặc username"
          value={form.login}
          onChange={(e) =>
            setForm({ ...form, login: e.target.value })
          }
          required
        />

        <input
          type="password"
          placeholder="Mật khẩu"
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
          required
        />

        <button disabled={loading}>
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>
    </div>
  );
}
