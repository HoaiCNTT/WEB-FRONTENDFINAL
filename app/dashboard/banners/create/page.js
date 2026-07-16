"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import bannerApi from "@/lib/api/bannerApi";
import styles from "@/styles/dashboard/bannercreate.module.css";

export default function CreateBannerPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    image: null, // 👈 File upload
    link: "",
    sort_order: 0,
    status: 1,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "image"
          ? files[0] // 👈 lấy file
          : name === "status" || name === "sort_order"
          ? Number(value)
          : value,
    }));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      return setError("Title is required");
    }

    if (!form.image) {
      return setError("Please upload a banner image");
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("link", form.link);
      formData.append("sort_order", form.sort_order);
      formData.append("status", form.status);
      formData.append("image", form.image); // 👈 gửi file

      await bannerApi.create(formData);

      alert("Banner created successfully! 🍔");
      router.push("/dashboard/banners");
    } catch (err) {
      console.error(err);
      setError("Failed to create banner. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= RENDER ================= */
  return (
    <div className={styles.container}>
      {/* ===== HEADER ===== */}
      <div className={styles.header}>
        <div className={styles.headerTitleGroup}>
          <h1 className={styles.title}>🍔 New Banner</h1>
          <p className={styles.subtitle}>
            Add a fresh promotion to your store
          </p>
        </div>
        <Link href="/dashboard/banners" className={styles.backLink}>
          ← Back to Menu
        </Link>
      </div>

      {/* ERROR */}
      {error && (
        <div className={styles.errorBox}>
          <span className={styles.errorIcon}>⚠️</span>
          {error}
        </div>
      )}

      {/* ===== FORM ===== */}
      <form onSubmit={handleSubmit} className={styles.formCard}>
        <div className={styles.formGrid}>
          {/* TITLE */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Banner Title *</label>
            <input
              type="text"
              name="title"
              className={styles.input}
              placeholder="E.g. Delicious Friday Deal"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          {/* IMAGE UPLOAD */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Banner Image *</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              className={styles.input}
              onChange={handleChange}
            />

            {form.image && (
              <div className={styles.imagePreviewWrapper}>
                <p className={styles.previewLabel}>Preview:</p>
                <img
                  src={URL.createObjectURL(form.image)}
                  alt="Preview"
                  className={styles.previewImg}
                />
              </div>
            )}
          </div>

          {/* LINK */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Promotion Link</label>
            <input
              type="text"
              name="link"
              className={styles.input}
              placeholder="/deals/today"
              value={form.link}
              onChange={handleChange}
            />
          </div>

          <div className={styles.row}>
            {/* SORT ORDER */}
            <div className={styles.formGroup} style={{ flex: 1 }}>
              <label className={styles.label}>Display Order</label>
              <input
                type="number"
                name="sort_order"
                className={styles.input}
                value={form.sort_order}
                onChange={handleChange}
              />
            </div>

            {/* STATUS */}
            <div className={styles.formGroup} style={{ flex: 1 }}>
              <label className={styles.label}>Availability</label>
              <select
                name="status"
                className={styles.selectStatus}
                value={form.status}
                onChange={handleChange}
              >
                <option value={1}>✅ Active (Serving)</option>
                <option value={0}>❌ Inactive (Closed)</option>
              </select>
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className={styles.formActions}>
          <button
            type="submit"
            disabled={loading}
            className={styles.btnPrimary}
          >
            {loading ? "Cooking..." : "🚀 Save Delicious Banner"}
          </button>

          <Link href="/dashboard/banners" className={styles.btnSecondary}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
