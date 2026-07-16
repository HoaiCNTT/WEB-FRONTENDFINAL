"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import comboApi from "@/lib/api/comboApi";
import productApi from "@/lib/api/productApi";

export default function CreateComboPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    status: 1,
    image: "",
    items: [],
  });

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await productApi.getAll();
        setProducts(res.data.data || []);
      } catch (err) {
        setError("Failed to load products.");
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleItemChange = (index, field, value) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: value };
    setForm({ ...form, items });
  };

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { product_id: "", quantity: 1 }],
    });
  };

  const removeItem = (index) => {
    const items = [...form.items];
    items.splice(index, 1);
    setForm({ ...form, items });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.name || !form.price) {
      setError("Name and price are required.");
      return;
    }

    if (form.items.length === 0) {
      setError("Combo must contain at least one product.");
      return;
    }

    const productIds = form.items.map(i => i.product_id);
    if (productIds.includes("") || new Set(productIds).size !== productIds.length) {
      setError("Each item must have a unique product.");
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      status: Number(form.status),
      items: form.items.map(i => ({
        product_id: Number(i.product_id),
        quantity: Number(i.quantity),
      })),
    };

    try {
      setSaving(true);
      await comboApi.create(payload);
      router.push("/dashboard/combos");
    } catch (err) {
      console.error(err);
      setError("Failed to create combo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Add Combo</h1>
      {error && <p className="text-red-600 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Name"
          className="input input-bordered w-full"
          required
        />

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="input input-bordered w-full"
        />

        <input
          type="number"
          name="price"
          value={form.price}
          onChange={handleChange}
          placeholder="Price"
          className="input input-bordered w-full"
          required
        />

        <input
          name="image"
          value={form.image}
          onChange={handleChange}
          placeholder="Image URL"
          className="input input-bordered w-full"
        />

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="input input-bordered w-full"
        >
          <option value={1}>Active</option>
          <option value={0}>Inactive</option>
        </select>

        <h2 className="font-bold mt-6">Combo Items</h2>

        {form.items.map((item, idx) => (
          <div key={idx} className="flex gap-2">
            <select
              value={item.product_id}
              onChange={(e) => handleItemChange(idx, "product_id", e.target.value)}
              className="input input-bordered flex-1"
              required
            >
              <option value="">Select product</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={1}
              value={item.quantity}
              onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
              className="input input-bordered w-24"
              required
            />

            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="btn btn-error btn-sm"
            >
              ✕
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addItem}
          disabled={loadingProducts}
          className="btn btn-sm btn-secondary"
        >
          Add Item
        </button>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary w-full"
        >
          {saving ? "Creating..." : "Create Combo"}
        </button>
      </form>
    </div>
  );
}
