"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import orderApi from "@/lib/api/orderApi";
import styles from "@/styles/dashboard/order-detail.module.css";

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      const res = await orderApi.get(id);
      const data = res.data?.data || res.data;
      setOrder(data);
    } catch (e) {
      console.error(e);
      alert("Failed to load order");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  if (loading) {
    return <div className={styles.container}>Loading order details...</div>;
  }

  if (!order) return null;

  return (
    <div className={styles.container}>
      {/* Back */}
      <Link href="/dashboard/orders" className={styles.backBtn}>
        ← Back to Orders List
      </Link>

      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Order #{order.id}</h1>
        <span className={`${styles.statusLabel} bg-yellow-100 text-yellow-700`}>
          {order.status}
        </span>
      </div>

      {/* Info grid */}
      <div className={styles.grid}>
        {/* Customer info */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Customer Information</h2>

          <div className={styles.infoLine}>
            <b>Name:</b>
            <span>{order.user?.name || "Guest"}</span>
          </div>

          <div className={styles.infoLine}>
            <b>Email:</b>
            <span>{order.user?.email || "N/A"}</span>
          </div>

          <div className={styles.infoLine}>
            <b>Phone:</b>
            <span>{order.user?.phone || "N/A"}</span>
          </div>

          <div className={styles.infoLine}>
            <b>Order Date:</b>
            <span>
              {new Date(order.created_at).toLocaleString("vi-VN")}
            </span>
          </div>
        </div>

        {/* Payment & shipping */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Payment & Shipping</h2>

          <div className={styles.infoLine}>
            <b>Shipping Address:</b>
            <span>{order.shipping_address || "N/A"}</span>
          </div>

          <div className={styles.infoLine}>
            <b>Payment Method:</b>
            <span>
              {order.payment_method
                ? order.payment_method.toUpperCase()
                : "N/A"}
            </span>
          </div>

          <div className={styles.infoLine} style={{ marginTop: 15 }}>
            <b style={{ color: "#d62828", fontSize: 16 }}>TOTAL:</b>
            <span style={{ color: "#d62828", fontSize: 18 }}>
              {Number(order.total).toLocaleString()} đ
            </span>
          </div>
        </div>
      </div>

      {/* Order items table */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Product</th>
              <th style={{ textAlign: "center" }}>Qty</th>
              <th>Unit Price</th>
              <th style={{ textAlign: "right" }}>Total</th>
            </tr>
          </thead>

          <tbody>
            {order.items && order.items.length > 0 ? (
              <>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                    <div style={{ fontWeight: 600 }}>
                        {item.product?.name || "Unknown product"}
                    </div>

                    <small style={{ color: "#999" }}>
                        Product ID: {item.product?.id || "—"}
                    </small>

                    {item.product?.options && (
                        <div style={{ fontSize: 12, color: "#777", marginTop: 4 }}>
                        Options: {JSON.stringify(item.product.options)}
                        </div>
                    )}
                    </td>
                    <td style={{ textAlign: "center" }}>
                      x{item.quantity}
                    </td>

                    <td className={styles.unitPrice}>
                      {Number(item.unit_price).toLocaleString()} đ
                    </td>

                    <td
                      className={styles.itemTotal}
                      style={{ textAlign: "right" }}
                    >
                      {Number(item.total_price).toLocaleString()} đ
                    </td>
                  </tr>
                ))}

                <tr className={styles.totalRow}>
                  <td colSpan="3" style={{ textAlign: "right", paddingRight: 20 }}>
                    Grand Total:
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {Number(order.total).toLocaleString()} đ
                  </td>
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", padding: 20 }}>
                  No items found in this order.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
