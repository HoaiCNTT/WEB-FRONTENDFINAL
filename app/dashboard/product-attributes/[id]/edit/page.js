"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import productAttributeApi from "@/lib/api/productAttributeApi";
import productApi from "@/lib/api/productApi";
import attributeApi from "@/lib/api/attributeApi";

export default function EditProductAttributePage() {
  const router = useRouter();
  const { id } = useParams();
  const [form, setForm] = useState({ product_id: "", attribute_id: "", value: "" });
  const [products, setProducts] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodRes, attrRes, paRes] = await Promise.all([
          productApi.getAll(),
          attributeApi.getAll(),
          productAttributeApi.get(id),
        ]);
        setProducts(prodRes.data);
        setAttributes(attrRes.data);
        setForm({
          product_id: paRes.data.product_id,
          attribute_id: paRes.data.attribute_id,
          value: paRes.data.value,
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setSaving(true);
      await productAttributeApi.update(id, form);
      router.push("/dashboard/product-attributes");
    } catch (err) {
      console.error(err);
      setError("Failed to update product attribute. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const original = products.find(p => p.id === form.product_id) && attributes.find(a => a.id === form.attribute_id);
    if (original) {
      setForm({ ...form }); // giữ nguyên nếu muốn reset về dữ liệu fetch lần đầu
    }
  };

  if (loading) return <p className="text-center text-xl mt-8">Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Product Attribute</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <select
          name="product_id"
          value={form.product_id}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
          disabled
        >
          <option value="">Select Product</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        <select
          name="attribute_id"
          value={form.attribute_id}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
          disabled
        >
          <option value="">Select Attribute</option>
          {attributes.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>

        <input
          type="text"
          name="value"
          value={form.value}
          onChange={handleChange}
          placeholder="Value"
          className="input input-bordered w-full"
          required
        />

        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary flex-1" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button type="button" className="btn btn-secondary flex-1" onClick={handleReset} disabled={saving}>
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}
