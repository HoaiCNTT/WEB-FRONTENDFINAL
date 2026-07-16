"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import bannerApi from "@/lib/api/bannerApi";
import styles from "@/styles/dashboard/bannercreate.module.css";

export default function EditBannerPage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({
    title: "",
    image: null,        // file mới (nếu upload)
    imagePreview: "",   // ảnh cũ từ backend
    link: "",
    sort_order: 0,
    status: 1,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    if (!id) return;

    const fetchBanner = async () => {
      try {
        const res = await bannerApi.get(id);
        const banner = res.data.data;

        setForm({
          title: banner.title,
          image: null,
          imagePreview: banner.image, // 👈 URL đầy đủ
          link: banner.link || "",
          sort_order: banner.sort_order || 0,
          status: banner.status ?? 1,
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load banner data");
      }
    };

    fetchBanner();
  }, [id]);

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "image") {
      const file = files[0];
      setForm((prev) => ({
        ...prev,
        image: file,
        imagePreview: file ? URL.createObjectURL(file) : prev.imagePreview,
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "status" || name === "sort_order"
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

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("link", form.link);
      formData.append("sort_order", form.sort_order);
      formData.append("status", form.status);

      // 👈 chỉ gửi image nếu user chọn ảnh mới
      if (form.image) {
        formData.append("image", form.image);
      }

      await bannerApi.update(id, formData);

      alert("Banner updated successfully ✨");
      router.push("/dashboard/banners");
    } catch (err) {
      console.error(err);
      setError("Failed to update banner");
    } finally {
      setLoading(false);
    }
  };

  /* ================= RENDER ================= */
  return (
    <div className={styles.container}>
      {/* HEADER */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>✏️ Edit Banner</h1>
          <p className={styles.subtitle}>Update your promotion banner</p>
        </div>
        <Link href="/dashboard/banners" className={styles.backLink}>
          ← Back
        </Link>
      </div>

      {error && (
        <div className={styles.errorBox}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.formCard}>
        <div className={styles.formGrid}>
          {/* TITLE */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Banner Title *</label>
            <input
              type="text"
              name="title"
              className={styles.input}
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          {/* IMAGE */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Banner Image</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              className={styles.input}
              onChange={handleChange}
            />

            {form.imagePreview && (
              <div className={styles.imagePreviewWrapper}>
                <p className={styles.previewLabel}>Preview:</p>
                <img
                  src={form.imagePreview}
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
              <label className={styles.label}>Status</label>
              <select
                name="status"
                className={styles.selectStatus}
                value={form.status}
                onChange={handleChange}
              >
                <option value={1}>✅ Active</option>
                <option value={0}>❌ Inactive</option>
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
            {loading ? "Updating..." : "💾 Save Changes"}
          </button>

          <Link href="/dashboard/banners" className={styles.btnSecondary}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
