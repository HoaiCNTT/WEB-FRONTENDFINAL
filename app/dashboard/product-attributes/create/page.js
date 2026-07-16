"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import productAttributeApi from "@/lib/api/productAttributeApi";
import productApi from "@/lib/api/productApi";
import attributeApi from "@/lib/api/attributeApi";

export default function EditProductAttributePage() {
  const { id } = useParams();
  const router = useRouter();
  const [form, setForm] = useState(null);
  const [products, setProducts] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [paRes, prodRes, attrRes] = await Promise.all([
          productAttributeApi.get(id),
          productApi.getAll(),
          attributeApi.getAll()
        ]);
        setForm(paRes.data);
        setProducts(prodRes.data);
        setAttributes(attrRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await productAttributeApi.update(id, form);
      router.push("/dashboard/product-attributes");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!form) return <p>Product Attribute not found</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Product Attribute #{id}</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <select name="product_id" value={form.product_id} onChange={handleChange} className="input input-bordered w-full" required>
          <option value="">Select Product</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        <select name="attribute_id" value={form.attribute_id} onChange={handleChange} className="input input-bordered w-full" required>
          <option value="">Select Attribute</option>
          {attributes.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>

        <input type="text" name="value" value={form.value} onChange={handleChange} placeholder="Value" className="input input-bordered w-full" required />

        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Update"}</button>
      </form>
    </div>
  );
}
