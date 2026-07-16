"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import comboApi from "@/lib/api/comboApi";
import productApi from "@/lib/api/productApi";

export default function EditComboPage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    status: 1,
    image: "",
    items: [],
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Fetch combo + products
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [comboRes, productsRes] = await Promise.all([
          comboApi.get(id),
          productApi.getAll(),
        ]);

        const combo = comboRes.data;

        setForm({
          name: combo.name || "",
          description: combo.description || "",
          price: combo.price ?? "",
          status: combo.status ?? 1,
          image: combo.image || "",
          items: (combo.items || []).map(i => ({
            product_id: String(i.product_id),
            quantity: String(i.quantity),
          })),
        });

        setProducts(productsRes.data.data || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load combo data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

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

    if (!form.name || !form.price || Number(form.price) <= 0) {
      setError("Name and valid price are required.");
      return;
    }

    if (form.items.length === 0) {
      setError("Combo must contain at least one product.");
      return;
    }

    const productIds = form.items.map(i => i.product_id);
    if (
      productIds.includes("") ||
      new Set(productIds).size !== productIds.length
    ) {
      setError("Each item must have a unique product.");
      return;
    }

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      status: Number(form.status),
      image: form.image,
      items: form.items.map(i => ({
        product_id: Number(i.product_id),
        quantity: Number(i.quantity),
      })),
    };

    try {
      setSaving(true);
      await comboApi.update(id, payload);
      router.push("/dashboard/combos");
    } catch (err) {
      console.error(err);
      setError("Failed to update combo.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Combo</h1>
      {error && <p className="text-red-600 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="input input-bordered w-full"
          placeholder="Name"
          required
        />

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="input input-bordered w-full"
          placeholder="Description"
        />

        <input
          type="number"
          name="price"
          value={form.price}
          onChange={handleChange}
          className="input input-bordered w-full"
          placeholder="Price"
          required
        />

        <input
          name="image"
          value={form.image}
          onChange={handleChange}
          className="input input-bordered w-full"
          placeholder="Image URL"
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
              onChange={(e) =>
                handleItemChange(idx, "product_id", e.target.value)
              }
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
              onChange={(e) =>
                handleItemChange(idx, "quantity", e.target.value)
              }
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
          className="btn btn-sm btn-secondary"
        >
          Add Item
        </button>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary w-full"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
