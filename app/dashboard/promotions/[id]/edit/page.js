"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import promotionApi from "@/lib/api/promotionApi";
import productApi from "@/lib/api/productApi";

export default function EditPromotionPage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({
    name: "",
    discount_amount: "",
    discount_percent: "",
    status: 1,
    product_ids: []
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [promoRes, productsRes] = await Promise.all([
          promotionApi.get(id),
          productApi.getAll()
        ]);

        setForm({
          name: promoRes.data.name,
          discount_amount: promoRes.data.discount_amount,
          discount_percent: promoRes.data.discount_percent,
          status: promoRes.data.status,
          product_ids: promoRes.data.products?.map(p => p.id) || []
        });

        setProducts(productsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked, options } = e.target;
    if (name === "product_ids") {
      const selected = Array.from(options).filter(o => o.selected).map(o => parseInt(o.value));
      setForm({ ...form, product_ids: selected });
    } else if (type === "checkbox") {
      setForm({ ...form, [name]: checked ? 1 : 0 });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await promotionApi.update(id, form);
      router.push("/dashboard/promotions");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-center py-4">Loading promotion data...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Promotion</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Promotion Name"
          className="input input-bordered w-full"
          required
        />

        <input
          type="number"
          name="discount_amount"
          value={form.discount_amount}
          onChange={handleChange}
          placeholder="Discount Amount"
          className="input input-bordered w-full"
        />

        <input
          type="number"
          name="discount_percent"
          value={form.discount_percent}
          onChange={handleChange}
          placeholder="Discount Percent"
          className="input input-bordered w-full"
        />

        <select
          multiple
          name="product_ids"
          value={form.product_ids}
          onChange={handleChange}
          className="input input-bordered w-full h-32"
        >
          {products.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            name="status"
            checked={form.status === 1}
            onChange={handleChange}
            className="checkbox"
          />
          <label>Active</label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
