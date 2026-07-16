"use client";

import { useSearchParams, useRouter } from "next/navigation";

export default function PaymentPage() {
  const router = useRouter();
  const params = useSearchParams();
  const orderId = params.get("order_id");

  if (!orderId) {
    return <p style={styles.loading}>Không tìm thấy đơn hàng</p>;
  }

  const goTo = (type) => {
    router.push(`/${type}?order_id=${orderId}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Chọn phương thức thanh toán</h1>

        <div style={styles.actions}>
          <button
            style={{ ...styles.payBtn, ...styles.momo }}
            onClick={() => goTo("payment/momo")}
          >
            💜 Thanh toán MoMo
          </button>

          <button
            style={{ ...styles.payBtn, ...styles.bank }}
            onClick={() => goTo("payment/bank")}
          >
            🏦 Chuyển khoản ngân hàng
          </button>

          <button
            style={{ ...styles.payBtn, ...styles.vnpay }}
            onClick={() => goTo("payment/vnpay")}
          >
            💳 Thanh toán VNPAY
          </button>
        </div>

        <button
          style={styles.backBtn}
          onClick={() => router.push(`/order/${orderId}`)}
        >
          ← Quay lại đơn hàng
        </button>
      </div>
    </div>
  );
}

/* ================= STYLE ================= */
const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  card: {
    width: "100%",
    maxWidth: 480,
    background: "#fff",
    borderRadius: 20,
    padding: 30,
    boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
    textAlign: "center",
    animation: "fadeIn 0.4s ease",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 25,
    color: "#0f172a",
  },

  actions: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },

  payBtn: {
    padding: 16,
    borderRadius: 14,
    border: "none",
    fontSize: 16,
    fontWeight: "600",
    cursor: "pointer",
    color: "#fff",
    transition: "0.25s",
  },

  momo: {
    background: "linear-gradient(135deg, #ec4899, #db2777)",
  },

  bank: {
    background: "linear-gradient(135deg, #16a34a, #15803d)",
  },

  vnpay: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
  },

  backBtn: {
    marginTop: 20,
    padding: 12,
    borderRadius: 12,
    border: "none",
    background: "#e5e7eb",
    cursor: "pointer",
    fontWeight: 500,
  },

  loading: {
    color: "#fff",
    textAlign: "center",
    marginTop: 50,
  },
};