"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import productIngredientApi from "@/lib/api/productIngredientApi";
import productApi from "@/lib/api/productApi";
import ingredientApi from "@/lib/api/ingredientApi";

export default function CreateProductIngredientPage() {
  const router = useRouter();
  const [form, setForm] = useState({ product_id: "", ingredient_id: "", quantity: 0 });
  const [products, setProducts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, ingredientsRes] = await Promise.all([
          productApi.getAll(),
          ingredientApi.getAll(),
        ]);
        setProducts(productsRes.data);
        setIngredients(ingredientsRes.data);
      } catch (err) {
        console.error("Failed to fetch products/ingredients:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await productIngredientApi.create(form);
      router.push("/dashboard/product-ingredients");
    } catch (err) {
      console.error("Failed to create item:", err);
      alert("Create failed. Check console for details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Add Product Ingredient</h1>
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
          {saving ? "Saving..." : "Add"}
        </button>
      </form>
    </div>
  );
}
