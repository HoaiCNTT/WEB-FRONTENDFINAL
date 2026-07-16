"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axiosClient";
import styles from "@/styles/(main)/profile.module.css";
import { clearAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
    avatar: null,
  });

  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState([]);
  const [orderLoading, setOrderLoading] = useState(false);

  const [histories, setHistories] = useState([]);

  const statusLabel = {
    pending: "Chờ xử lý",
    paid: "Đã thanh toán",
    shipped: "Đang giao",
    completed: "Hoàn thành",
    cancelled: "Đã hủy",
  };

  // ================= LOAD =================
  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (!raw) return;

    const localUser = JSON.parse(raw);

    // USER
    api.get(`/users/${localUser.id}`)
      .then((res) => {
        setUser(res.data.data);
        setForm({
          name: res.data.data.name || "",
          phone: res.data.data.phone || "",
          password: "",
          avatar: null,
        });
      })
      .catch(() => setUser(null));

    // ORDERS
    api.get("/orders", {
      params: { user_id: localUser.id },
    }).then((res) => {
      setOrders(res.data.data || []);
    });

    loadHistories(localUser.id);
  }, []);

  const loadHistories = async (userId) => {
    const res = await api.get("/order-status-history", {
      params: { user_id: userId },
    });
    setHistories(res.data || []);
  };

  if (!user) return <p>Bạn chưa đăng nhập</p>;

  // ================= UPDATE =================
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);

      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("phone", form.phone);
      if (form.password) fd.append("password", form.password);
      if (form.avatar) fd.append("avatar", form.avatar);

      const res = await api.post(
        `/users/${user.id}?_method=PUT`,
        fd
      );

      const updatedUser = res.data.data;
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      alert("Cập nhật thành công!");
    } catch {
      alert("Cập nhật thất bại");
    } finally {
      setLoading(false);
    }
  };

  // ================= DELETE =================
  const handleDelete = async () => {
    if (!confirm("Bạn có chắc chắn muốn xóa tài khoản này không?")) return;

    await api.delete(`/users/${user.id}`);
    clearAuth();
    alert("Tài khoản đã bị xóa");
    window.location.href = "/";
  };

  // ================= CANCEL =================
  const cancelOrder = async (orderId) => {
    const order = orders.find((o) => o.id === orderId);

    if (!order || order.status !== "pending") {
      alert("Không thể hủy đơn này");
      return;
    }

    if (!confirm("Bạn chắc chắn muốn hủy?")) return;

    try {
      setOrderLoading(true);

      await api.delete(`/orders/${orderId}`);

      setOrders((prev) => prev.filter((o) => o.id !== orderId));

      await loadHistories(user.id);

      alert("Đã hủy đơn");
    } finally {
      setOrderLoading(false);
    }
  };

  // ================= NAVIGATION =================
  const goToDetail = (id) => {
    router.push(`/order/${id}`);
  };

  const payNow = (order) => {
    // 👉 bạn có thể đổi sang /vnpay
    router.push(`/payment?order_id=${order.id}`);
  };

  return (
    <div className={styles.page}>
      {/* ================= USER ================= */}
      <div className={styles.card}>
        <h1>Hồ sơ cá nhân</h1>

        <div className={styles.avatarWrapper}>
          <img
            src={user.avatar || "/images/users/default-avatar.png"}
            className={styles.avatar}
          />
        </div>

        <label>Tên</label>
        <input name="name" value={form.name} onChange={handleChange} />

        <label>Mật khẩu</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} />

        <label>SĐT</label>
        <input name="phone" value={form.phone} onChange={handleChange} />

        <label>Avatar</label>
        <input type="file" name="avatar" onChange={handleChange} />

        <button onClick={handleUpdate}>
          {loading ? "Đang lưu..." : "Cập nhật"}
        </button>

        <hr />

        <button onClick={handleDelete} className={styles.danger}>
          ❌ Xóa tài khoản
        </button>
      </div>

      {/* ================= ORDERS ================= */}
      <div className={styles.card}>
        <h1>Đơn hàng của tôi</h1>

        {orders.length === 0 && <p>Chưa có đơn hàng</p>}

        {orders.map((order) => (
          <div key={order.id} className={styles.orderItem}>
            <p><b>Mã:</b> #{order.id}</p>

            <p>
              <b>Trạng thái:</b>{" "}
              <span className={styles.status}>
                {statusLabel[order.status]}
              </span>
            </p>

            <p>
              <b>Tổng:</b>{" "}
              {Number(order.total).toLocaleString()}₫
            </p>

            {/* ===== ACTIONS ===== */}
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              
              {/* 👁️ DETAIL */}
              <button onClick={() => goToDetail(order.id)}>
                👁️ Xem
              </button>

              {/* 💳 PAY */}
              {order.status === "pending" && (
                <button
                  onClick={() => payNow(order)}
                  style={{ background: "#4CAF50", color: "#fff" }}
                >
                  💳 Thanh toán
                </button>
              )}

              {/* ❌ CANCEL */}
              {order.status === "pending" && (
                <button
                  onClick={() => cancelOrder(order.id)}
                  className={styles.cancelBtn}
                >
                  ❌ Hủy
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ================= HISTORY ================= */}
      <div className={styles.card}>
        <h1>Lịch sử đơn</h1>

        {histories.length === 0 && <p>Chưa có</p>}

        {histories.map((h) => (
          <div key={h.id} className={styles.historyItem}>
            <p><b>Đơn:</b> #{h.order_id}</p>

            <p>
              <b>Trạng thái:</b>{" "}
              {statusLabel[h.status] || h.status}
            </p>

            <p className={styles.historyTime}>
              {new Date(h.created_at).toLocaleString("vi-VN")}
            </p>

            {h.note && <p>{h.note}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}