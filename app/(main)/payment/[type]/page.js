"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import api from "@/lib/axiosClient";

export default function PaymentQRPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { type } = useParams();

  const orderId = params.get("order_id");

  const [order, setOrder] = useState(null);

  // ================= LOAD ORDER =================
  useEffect(() => {
    if (!orderId) return;

    const load = async () => {
      const res = await api.get(`/orders/${orderId}`);
      setOrder(res.data.data);
    };

    load();
  }, [orderId]);

  // ================= AUTO CHECK STATUS =================
  useEffect(() => {
    if (!orderId) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/orders/${orderId}`);
        const updated = res.data.data;

        if (updated.status === "completed") {
          clearInterval(interval);
          alert("Thanh toán thành công!");
          router.push("/user/profile");
        }
      } catch {}
    }, 3000); // check mỗi 3s

    return () => clearInterval(interval);
  }, [orderId]);

  // ================= CONFIRM BUTTON =================
  const confirmPaid = async () => {
    await api.put(`/orders/${orderId}`, {
      status: "completed",
    });
  };

  if (!order) return <p>Đang tải...</p>;

  // ================= QR =================
  const bankCode =
    type === "momo" ? "MOMO" :
    type === "bank" ? "AGRIBANK" :
    "VNPAY";

  const qrUrl = `https://img.vietqr.io/image/VCB-0123456789-compact2.png?amount=${order.total}&addInfo=THANHTOAN%20${order.id}`;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1>Thanh toán {type.toUpperCase()}</h1>

        <img src={qrUrl} width={250} />

        <p><b>Mã đơn:</b> #{order.id}</p>
        <p><b>Số tiền:</b> {Number(order.total).toLocaleString()}đ</p>

        <p style={styles.note}>
          Quét QR bằng {bankCode} để thanh toán
        </p>

        <button style={styles.success} onClick={confirmPaid}>
          ✅ Tôi đã thanh toán
        </button>

        <button
          style={styles.back}
          onClick={() => router.push(`/order/${orderId}`)}
        >
          ← Quay lại
        </button>
      </div>
    </div>
  );
}
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg,#0f172a,#1e293b)",
  },

  card: {
    background: "#fff",
    padding: 30,
    borderRadius: 20,
    textAlign: "center",
    width: 350,
  },

  momo: {
    background: "#d82d8b",
    color: "#fff",
    padding: 12,
    margin: 5,
    borderRadius: 10,
    width: "100%",
  },

  bank: {
    background: "#16a34a",
    color: "#fff",
    padding: 12,
    margin: 5,
    borderRadius: 10,
    width: "100%",
  },

  vnpay: {
    background: "#2563eb",
    color: "#fff",
    padding: 12,
    margin: 5,
    borderRadius: 10,
    width: "100%",
  },

  success: {
    marginTop: 10,
    background: "#22c55e",
    color: "#fff",
    padding: 12,
    borderRadius: 10,
    width: "100%",
  },

  back: {
    marginTop: 10,
    background: "#e5e7eb",
    padding: 10,
    borderRadius: 10,
    width: "100%",
  },

  note: {
    marginTop: 10,
    color: "#555",
  },
};