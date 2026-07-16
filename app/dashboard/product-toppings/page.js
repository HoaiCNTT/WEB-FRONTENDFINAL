"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import productToppingApi from "@/lib/api/productToppingApi";

export default function ProductToppingsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await productToppingApi.getAll();
      setItems(res.data);
    } catch (err) {
      console.error("Failed to fetch product toppings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this product topping?")) return;
    try {
      await productToppingApi.delete(id);
      setItems(prev => prev.filter(i => i.id !== id)); // Optimistic update
    } catch (err) {
      console.error("Failed to delete product topping:", err);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Product Toppings</h1>
        <Link href="/dashboard/product-toppings/create" className="btn btn-primary">+ Add</Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-10">
          <span className="text-gray-500">Loading...</span>
        </div>
      ) : (
        <table className="min-w-full table-auto border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Product</th>
              <th className="p-2 border">Topping</th>
              <th className="p-2 border">Price</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? items.map(i => (
              <tr key={i.id} className="hover:bg-gray-50">
                <td className="p-2 border">{i.id}</td>
                <td className="p-2 border">{i.product?.name ?? "-"}</td>
                <td className="p-2 border">{i.topping?.name ?? "-"}</td>
                <td className="p-2 border">{i.price ?? "-"}</td>
                <td className="p-2 border space-x-2">
                  <Link href={`/dashboard/product-toppings/${i.id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                  <button onClick={() => handleDelete(i.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" className="text-center py-4 text-gray-500">
                  No product toppings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
