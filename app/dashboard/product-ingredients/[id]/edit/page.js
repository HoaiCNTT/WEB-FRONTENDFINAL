"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import productIngredientApi from "@/lib/api/productIngredientApi";
import productApi from "@/lib/api/productApi";
import ingredientApi from "@/lib/api/ingredientApi";

export default function EditProductIngredientPage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({ product_id: "", ingredient_id: "", quantity: 0 });
  const [products, setProducts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, ingredientsRes, itemRes] = await Promise.all([
          productApi.getAll(),
          ingredientApi.getAll(),
          productIngredientApi.get(id)
        ]);
        setProducts(productsRes.data);
        setIngredients(ingredientsRes.data);
        setForm({
          product_id: itemRes.data.product_id,
          ingredient_id: itemRes.data.ingredient_id,
          quantity: itemRes.data.quantity
        });
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await productIngredientApi.update(id, form);
      router.push("/dashboard/product-ingredients");
    } catch (err) {
      console.error("Failed to update item:", err);
      alert("Update failed. Check console for details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Product Ingredient</h1>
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
          name="ingredient_id"
          value={form.ingredient_id}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
        >
          <option value="">Select Ingredient</option>
          {ingredients.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>

        <input
          type="number"
          name="quantity"
          value={form.quantity}
          onChange={handleChange}
          placeholder="Quantity"
          className="input input-bordered w-full"
          min={0}
          step={0.01}
          required
        />

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
