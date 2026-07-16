"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { register, isLoggedIn } from "@/lib/auth";
import styles from "@/styles/(main)/login.module.css";

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [form, setForm] = useState({
    name: "",
    username: "",
    phone: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ Đã login thì không cho vào register
  useEffect(() => {
    if (isLoggedIn()) {
      router.replace(redirect);
    }
  }, [redirect, router]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await register(form);

    setLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    router.replace(redirect);
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={submit}>
        <h1>Đăng ký</h1>

        {error && <p className={styles.error}>{error}</p>}

        <input
          placeholder="Tên"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          required
        />

        <input
          placeholder="Tên người dùng"
          value={form.username}
          onChange={(e) =>
            setForm({ ...form, username: e.target.value })
          }
        />

        <input
          placeholder="Số điện thoại (tùy chọn)"
          value={form.phone}
          onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
          }
        />

        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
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
          {loading ? "Đang đăng ký..." : "Đăng ký"}
        </button>
      </form>
    </div>
  );
}
