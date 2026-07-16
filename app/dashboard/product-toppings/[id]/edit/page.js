"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import productToppingApi from "@/lib/api/productToppingApi";
import productApi from "@/lib/api/productApi";
import toppingApi from "@/lib/api/toppingApi";

export default function EditProductToppingPage() {
  const router = useRouter();
  const { id } = useParams();
  const [form, setForm] = useState({ product_id: "", topping_id: "", price: "" });
  const [products, setProducts] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ptRes, productsRes, toppingsRes] = await Promise.all([
          productToppingApi.get(id),
          productApi.getAll(),
          toppingApi.getAll()
        ]);
        setForm({
          product_id: ptRes.data.product_id,
          topping_id: ptRes.data.topping_id,
          price: ptRes.data.price
        });
        setProducts(productsRes.data);
        setToppings(toppingsRes.data);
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
      await productToppingApi.update(id, form);
      router.push("/dashboard/product-toppings");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Product Topping</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <select name="product_id" value={form.product_id} onChange={handleChange} className="input input-bordered w-full" required>
          <option value="">Select Product</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        <select name="topping_id" value={form.topping_id} onChange={handleChange} className="input input-bordered w-full" required>
          <option value="">Select Topping</option>
          {toppings.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>

        <input type="number" name="price" value={form.price} onChange={handleChange} placeholder="Price" className="input input-bordered w-full" required/>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
