"use client";

import "@/styles/dashboard/category-form.css";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import categoryApi from "@/lib/api/categoryApi";

export default function EditCategoryPage() {
  const router = useRouter();
  const { id } = useParams();
  const categoryId = Number(id);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    image: "",      // lưu URL hiện tại
    parent_id: null,
    sort_order: 0,
    description: "",
    status: 1,
  });

  const [file, setFile] = useState(null); // lưu file upload mới
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, parentRes] = await Promise.all([
          categoryApi.get(categoryId),
          categoryApi.getAll(),
        ]);

        setForm({
          name: catRes.data.name,
          slug: catRes.data.slug,
          image: catRes.data.image || "",
          parent_id: catRes.data.parent_id,
          sort_order: catRes.data.sort_order || 0,
          description: catRes.data.description || "",
          status: catRes.data.status,
        });

        setParents(parentRes.data.data || []);
      } catch (err) {
        console.error(err);
        setError("Error loading category data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [categoryId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]:
        name === "parent_id"
          ? value === "" ? null : Number(value)
          : value
    }));
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      // hiển thị preview ngay lập tức
      setForm(prev => ({
        ...prev,
        image: URL.createObjectURL(f)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.name || !form.slug) {
      setError("Name and slug are required");
      return;
    }

    try {
      setSaving(true);

      // tạo FormData để upload file
      const data = new FormData();
      data.append("name", form.name);
      data.append("slug", form.slug);
      data.append("parent_id", form.parent_id ?? "");
      data.append("sort_order", form.sort_order);
      data.append("description", form.description);
      data.append("status", form.status);
      if (file) data.append("image", file); // chỉ thêm file nếu có

      await categoryApi.update(categoryId, data, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      router.push("/dashboard/categories");
    } catch (err) {
      console.error(err);
      setError("Failed to update category");
    } finally {
      setSaving(false);
    }
  };

  // ===== loại bỏ chính nó + con cháu =====
  const isDescendant = (list, parentId, targetId) =>
    list.some(c =>
      c.parent_id === parentId &&
      (c.id === targetId || isDescendant(list, c.id, targetId))
    );

  const renderParentOptions = (list, parentId = null, level = 0) =>
    list
      .filter(c =>
        c.parent_id === parentId &&
        c.id !== categoryId &&
        !isDescendant(list, c.id, categoryId)
      )
      .flatMap(c => [
        <option key={c.id} value={c.id}>
          {"— ".repeat(level)}{c.name}
        </option>,
        ...renderParentOptions(list, c.id, level + 1)
      ]);

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="category-form-page">
      {/* ===== HEADER ===== */}
      <div className="page-header">
        <h1>Edit Category</h1>
        <button
          className="btn primary"
          onClick={handleSubmit}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {/* ===== FORM ===== */}
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name *</label>
          <input name="name" value={form.name} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label>Slug *</label>
          <input name="slug" value={form.slug} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label>Image</label>
          <input type="file" onChange={handleFileChange} />
          {form.image && (
            <div className="image-preview">
              <img src={form.image} alt="" />
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Parent Category</label>
          <select
            name="parent_id"
            value={form.parent_id ?? ""}
            onChange={handleChange}
          >
            <option value="">No Parent</option>
            {renderParentOptions(parents)}
          </select>
        </div>

        <div className="form-group">
          <label>Sort Order</label>
          <input
            type="number"
            name="sort_order"
            value={form.sort_order}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Status</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value={1}>Active</option>
            <option value={0}>Inactive</option>
          </select>
        </div>
      </form>
    </div>
  );
}
