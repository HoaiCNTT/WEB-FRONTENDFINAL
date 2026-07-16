"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import orderApi from "@/lib/api/orderApi";
import styles from "../../../../../styles/dashboard/EditOrder.module.css";

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function EditOrderPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // ===== FETCH ORDER =====
  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await orderApi.get(id);
      const data = res.data?.data || res.data;

      setOrder(data);
      setStatus(data.status);
    } catch (err) {
      console.error(err);
      setError("Failed to load order");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  // ===== SAVE =====
  const handleSave = async () => {
    if (!status || saving) return;

    try {
      setSaving(true);
      await orderApi.update(id, { status });
      alert("Order status updated successfully");
      router.push("/dashboard/orders");
    } catch (err) {
      console.error(err);
      alert("Failed to update order");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading order...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  if (!order) return null;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        Edit Order #{order.id}
      </h1>

      <p className={styles.subtitle}>
        Update order status for this order
      </p>

      {/* STATUS */}
      <div className={styles.formGroup}>
        <label className={styles.label}>Order Status</label>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={styles.select}
          disabled={saving}
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* ACTIONS */}
      <div className={styles.actions}>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`${styles.saveBtn} ${
            saving ? styles.disabled : ""
          }`}
        >
          {saving ? "Saving..." : "Save"}
        </button>

        <button
          onClick={() => router.back()}
          disabled={saving}
          className={styles.cancelBtn}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
