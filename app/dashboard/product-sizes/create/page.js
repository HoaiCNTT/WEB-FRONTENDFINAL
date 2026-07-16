"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import productSizeApi from "@/lib/api/productSizeApi";
import productApi from "@/lib/api/productApi";
import sizeApi from "@/lib/api/sizeApi";

export default function CreateProductSizePage() {
  const router = useRouter();
  const [form, setForm] = useState({ product_id: "", size_id: "", price: "" });
  const [products, setProducts] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, sizeRes] = await Promise.all([productApi.getAll(), sizeApi.getAll()]);
        setProducts(prodRes.data);
        setSizes(sizeRes.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load products or sizes. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await productSizeApi.create(form);
      router.push("/dashboard/product-sizes");
    } catch (err) {
      console.error(err);
      setError("Failed to create product size. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading form...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Add Product Size</h1>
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
          {saving ? "Saving..." : "Add Size"}
        </button>
      </form>
    </div>
  );
}
