"use client";

import "@/styles/dashboard/product-edit.css";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import productApi from "@/lib/api/productApi";
import categoryApi from "@/lib/api/categoryApi";

export default function EditProductPage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    category_id: "",
    price: "",
    description: "",
    status: 1,
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /* =========================
     LOAD PRODUCT + CATEGORY
  ========================= */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          productApi.get(id),
          categoryApi.getAll(),
        ]);

        // ✅ FIX ĐÚNG RESOURCE
        const product =
  productRes?.data?.data?.[0] ||
  productRes?.data?.data ||
  productRes?.data?.product ||
  productRes?.data ||
  {};
        const allCategories = categoryRes?.data?.data || [];
        setCategories(allCategories);
        setForm({
          name: product.name || "",
          slug: product.slug || "",
          category_id: product.category_id || "",
          price: product.price || "",
          description: product.description || "",
          status: product.status ?? 1,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  /* =========================
     HANDLERS
  ========================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await productApi.update(id, form);
      router.push("/dashboard/products");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="loading">Loading...</p>;

  /* =========================
     RENDER
  ========================= */
  return (
    <div className="product-edit-page">
      <div className="page-header">
        <h1>Edit Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="edit-form">
        <div className="form-grid">
          <div className="form-group">
            <label>Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              
              required
            />
          </div>

          <div className="form-group">
            <label>Slug</label>
            <input
              name="slug"
              value={form.slug}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select name="category_id"value={form.category_id ||""} onChange={handleChange}>
                <option value="">Chọn danh mục</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
          </div>

          <div className="form-group">
            <label>Price</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
            />
          </div>

          <div className="form-group full">
            <label>Description</label>
            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
            />
          </div>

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
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn ghost"
            onClick={() => router.back()}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn primary"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
