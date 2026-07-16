"use client";

import "@/styles/dashboard/category-form.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import categoryApi from "@/lib/api/categoryApi";

export default function CreateCategoryPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    parent_id: "",
    sort_order: 0,
    description: "",
    status: 1,
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [parents, setParents] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // FETCH PARENT CATEGORIES
  // =========================
  useEffect(() => {
    categoryApi.getAll().then((res) => {
      setParents(res.data?.data || []);
    });
  }, []);

  // =========================
  // HANDLE INPUT CHANGE
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // IMAGE CHANGE
  // =========================
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // =========================
  // SUBMIT
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.slug) {
      setError("Name và Slug là bắt buộc");
      return;
    }

    try {
      setSaving(true);

      const data = new FormData();
      data.append("name", form.name);
      data.append("slug", form.slug);
      data.append("parent_id", form.parent_id || "");
      data.append("sort_order", form.sort_order);
      data.append("description", form.description);
      data.append("status", form.status);

      if (imageFile) {
        data.append("image", imageFile);
      }

      await categoryApi.create(data);

      router.push("/dashboard/categories");
    } catch (e) {
      console.error(e);
      setError("Tạo category thất bại");
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // RENDER PARENT OPTIONS
  // =========================
  const renderParentOptions = (list, parentId = null, level = 0) =>
    list
      .filter((c) => c.parent_id === parentId)
      .flatMap((c) => [
        <option key={c.id} value={c.id}>
          {"— ".repeat(level)}
          {c.name}
        </option>,
        ...renderParentOptions(list, c.id, level + 1),
      ]);

  return (
    <div className="category-form-page">
      {/* ===== HEADER ===== */}
      <div className="page-header">
        <h1>Create Category</h1>
        <button
          onClick={handleSubmit}
          className="btn primary"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Category"}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {/* ===== FORM ===== */}
      <form className="form-card" onSubmit={handleSubmit}>
        {/* NAME */}
        <div className="form-group">
          <label>Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Burger, Drink..."
          />
        </div>

        {/* SLUG */}
        <div className="form-group">
          <label>Slug *</label>
          <input
            name="slug"
            value={form.slug}
            onChange={handleChange}
            placeholder="burger, drink"
          />
        </div>

        {/* IMAGE */}
        <div className="form-group">
          <label>Category Image</label>
          <input type="file" accept="image/*" onChange={handleImageChange} />

          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="preview" />
            </div>
          )}
        </div>

        {/* PARENT */}
        <div className="form-group">
          <label>Parent Category</label>
          <select
            name="parent_id"
            value={form.parent_id}
            onChange={handleChange}
          >
            <option value="">No Parent</option>
            {renderParentOptions(parents)}
          </select>
        </div>

        {/* SORT */}
        <div className="form-group">
          <label>Sort Order</label>
          <input
            type="number"
            name="sort_order"
            value={form.sort_order}
            onChange={handleChange}
          />
        </div>

        {/* DESCRIPTION */}
        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        {/* STATUS */}
        <div className="form-group">
          <label>Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value={1}>Active</option>
            <option value={0}>Inactive</option>
          </select>
        </div>
      </form>
    </div>
  );
}
