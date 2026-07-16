"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import productIngredientApi from "@/lib/api/productIngredientApi";
import productApi from "@/lib/api/productApi";
import ingredientApi from "@/lib/api/ingredientApi";

export default function ProductIngredientsPage() {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [itemsRes, productsRes, ingredientsRes] = await Promise.all([
        productIngredientApi.getAll(),
        productApi.getAll(),
        ingredientApi.getAll(),
      ]);

      setItems(itemsRes.data);
      setProducts(productsRes.data);
      setIngredients(ingredientsRes.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Maps for fast lookup
  const productsMap = useMemo(() => {
    return products.reduce((acc, p) => {
      acc[p.id] = p.name;
      return acc;
    }, {});
  }, [products]);

  const ingredientsMap = useMemo(() => {
    return ingredients.reduce((acc, i) => {
      acc[i.id] = i.name;
      return acc;
    }, {});
  }, [ingredients]);

  // Delete handler
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    try {
      await productIngredientApi.delete(id);
      setItems(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Failed to delete:", err);
      alert("Delete failed. Check console for details.");
    }
  };

  // Render table rows
  const renderTableRows = useMemo(() => {
    return items.map(item => (
      <tr key={item.id} className="hover:bg-gray-50">
        <td className="p-2 border">{productsMap[item.product_id] || "N/A"}</td>
        <td className="p-2 border">{ingredientsMap[item.ingredient_id] || "N/A"}</td>
        <td className="p-2 border">{item.quantity}</td>
        <td className="p-2 border space-x-2">
          <Link href={`/dashboard/product-ingredients/${item.id}/edit`} className="btn btn-sm btn-warning">Edit</Link>
          <button onClick={() => handleDelete(item.id)} className="btn btn-sm btn-error">Delete</button>
        </td>
      </tr>
    ));
  }, [items, productsMap, ingredientsMap]);

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Product Ingredients</h1>
        <Link href="/dashboard/product-ingredients/create" className="btn btn-primary">+ Add Product Ingredient</Link>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Product</th>
                <th className="p-2 border">Ingredient</th>
                <th className="p-2 border">Quantity</th>
                <th className="p-2 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length > 0 ? renderTableRows : (
                <tr>
                  <td colSpan="4" className="text-center p-4 text-gray-500">No items found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
