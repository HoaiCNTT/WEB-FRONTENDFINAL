"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import productSizeApi from "@/lib/api/productSizeApi";
import productApi from "@/lib/api/productApi";
import sizeApi from "@/lib/api/sizeApi";

export default function EditProductSizePage() {
  const router = useRouter();
  const { id } = useParams();
  const [form, setForm] = useState({ product_id: "", size_id: "", price: "" });
  const [products, setProducts] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, sizeRes, itemRes] = await Promise.all([
          productApi.getAll(),
          sizeApi.getAll(),
          productSizeApi.get(id)
        ]);
        setProducts(prodRes.data);
        setSizes(sizeRes.data);
        setForm({
          product_id: itemRes.data.product_id,
          size_id: itemRes.data.size_id,
          price: itemRes.data.price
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
    setSaving(true);
    setError(null);
    try {
      await productSizeApi.update(id, form);
      router.push("/dashboard/product-sizes");
    } catch (err) {
      console.error(err);
      setError("Failed to update product size. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading form...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Product Size</h1>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <select
          name="product_id"
          value={form.product_id}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
        >
          <option value="">Select Product</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        <select
          name="size_id"
          value={form.size_id}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
        >
          <option value="">Select Size</option>
          {sizes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        <input
          type="number"
          name="price"
          value={form.price}
          onChange={handleChange}
          placeholder="Price"
          className="input input-bordered w-full"
          required
        />

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
