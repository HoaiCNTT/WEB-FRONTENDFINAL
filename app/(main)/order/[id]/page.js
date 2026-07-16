"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import orderApi from "@/lib/api/orderApi";
import productImageApi from "@/lib/api/productImageApi";

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState({});
  const [actionLoading, setActionLoading] = useState(false);

  const statusLabel = {
    pending: "Chờ xử lý",
    paying: "Đang thanh toán",
    paid: "Đã thanh toán",
    shipped: "Đang giao",
    completed: "Hoàn thành",
    cancelled: "Đã hủy",
  };

  // ================= LOAD ORDER =================
  useEffect(() => {
    if (!id) return;

    const load = async () => {
      try {
        const res = await orderApi.get(id);
        const data = res.data?.data || res.data;
        setOrder(data);

        // 👉 lấy ảnh product riêng
        const imgRes = await productImageApi.getAll();
        const imgList = imgRes.data?.data || imgRes.data || [];

        const map = {};
        imgList.forEach(img => {
          if (!map[img.product_id]) {
            map[img.product_id] = img.url;
          }
        });

        setImages(map);

      } catch (err) {
        console.error("Load order failed:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  // ================= ACTIONS =================
  const cancelOrder = async () => {
    if (!confirm("Bạn chắc chắn muốn hủy đơn?")) return;

    try {
      setActionLoading(true);

      await orderApi.delete(id);

      alert("Đã hủy đơn");
      router.push("/user/profile");
    } finally {
      setActionLoading(false);
    }
  };

  const payNow = () => {
    router.push(`/payment?order_id=${id}`);
    // hoặc:
    // router.push(`/vnpay?order_id=${id}`);
  };

  // ================= UI =================
  if (loading || !order) {
    return (
      <div style={styles.center}>
        <p>Đang tải đơn hàng...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1>Chi tiết đơn #{order.id}</h1>

        {/* STATUS */}
        <p>
          <b>Trạng thái:</b>{" "}
          <span style={styles.status}>
            {statusLabel[order.status] || order.status}
          </span>
        </p>

        <p>
          <b>Ngày tạo:</b>{" "}
          {new Date(order.created_at).toLocaleString("vi-VN")}
        </p>

        {/* ITEMS */}
        <div style={styles.items}>
          {order.items?.map((item) => {
            const img = images[item.product_id];

            return (
              <div key={item.id} style={styles.item}>
                {/* IMAGE */}
                <img
                  src={img || "/images/no-image.png"}
                  style={styles.image}
                />

                {/* INFO */}
                <div style={{ flex: 1 }}>
                  <h3>{item.product_name || "Sản phẩm"}</h3>

                  <p>Số lượng: {item.quantity}</p>

                  <p>
                    Giá:{" "}
                    {Number(item.price).toLocaleString()}₫
                  </p>

                  {/* OPTIONS */}
                  {item.options && (
                    <div style={styles.options}>
                      {item.options.size && (
                        <p>Size: {item.options.size}</p>
                      )}
                      {item.options.toppings?.length > 0 && (
                        <p>
                          Topping:{" "}
                          {item.options.toppings.join(", ")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* TOTAL */}
        <h2 style={styles.total}>
          Tổng: {Number(order.total).toLocaleString()}₫
        </h2>

        {/* ACTIONS */}
        <div style={styles.actions}>
          <button onClick={() => router.back()}>
            ← Quay lại
          </button>

          {order.status === "pending" && (
            <>
              <button
                onClick={payNow}
                style={styles.pay}
              >
                💳 Thanh toán
              </button>

              <button
                onClick={cancelOrder}
                disabled={actionLoading}
                style={styles.cancel}
              >
                ❌ Hủy đơn
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= STYLE ================= */
const styles = {
  container: {
    minHeight: "100vh",
    background: "#f1f5f9",
    display: "flex",
    justifyContent: "center",
    padding: 20,
  },

  center: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    width: "100%",
    maxWidth: 800,
    background: "#fff",
    padding: 20,
    borderRadius: 15,
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  },

  status: {
    padding: "4px 10px",
    background: "#fde68a",
    borderRadius: 6,
  },

  items: {
    marginTop: 20,
  },

  item: {
    display: "flex",
    gap: 15,
    marginBottom: 15,
    paddingBottom: 10,
    borderBottom: "1px solid #eee",
  },

  image: {
    width: 80,
    height: 80,
    objectFit: "cover",
    borderRadius: 10,
  },

  options: {
    fontSize: 13,
    color: "#555",
  },

  total: {
    marginTop: 20,
    textAlign: "right",
    color: "#dc2626",
  },

  actions: {
    marginTop: 20,
    display: "flex",
    gap: 10,
    justifyContent: "flex-end",
  },

  pay: {
    background: "#22c55e",
    color: "#fff",
    padding: "10px 15px",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },

  cancel: {
    background: "#ef4444",
    color: "#fff",
    padding: "10px 15px",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
};