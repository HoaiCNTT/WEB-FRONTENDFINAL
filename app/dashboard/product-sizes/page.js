"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import productSizeApi from "@/lib/api/productSizeApi";

export default function ProductSizesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productSizeApi.getAll();
      setItems(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load product sizes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this product size?")) return;
    try {
      await productSizeApi.delete(id);
      setItems(prev => prev.filter(i => i.id !== id)); // functional update
    } catch (err) {
      console.error(err);
      alert("Failed to delete the product size. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-4">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Product Sizes</h1>
        <Link href="/dashboard/product-sizes/create" className="btn btn-primary">
          + Add Size
        </Link>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {items.length === 0 ? (
        <p className="text-gray-500">No product sizes found.</p>
      ) : (
        <table className="min-w-full border border-gray-300 table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border text-left">ID</th>
              <th className="p-2 border text-left">Product</th>
              <th className="p-2 border text-left">Size</th>
              <th className="p-2 border text-left">Price</th>
              <th className="p-2 border text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i.id} className="hover:bg-gray-50">
                <td className="p-2 border">{i.id}</td>
                <td className="p-2 border">{i.product?.name ?? "N/A"}</td>
                <td className="p-2 border">{i.size?.name ?? "N/A"}</td>
                <td className="p-2 border">{i.price ?? "-"}</td>
                <td className="p-2 border space-x-2">
                  <Link
                    href={`/dashboard/product-sizes/${i.id}/edit`}
                    className="text-blue-600 hover:underline"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(i.id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
