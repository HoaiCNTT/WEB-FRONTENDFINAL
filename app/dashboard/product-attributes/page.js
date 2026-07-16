"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import productAttributeApi from "@/lib/api/productAttributeApi";

export default function ProductAttributesPage() {
  const [productAttributes, setProductAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const res = await productAttributeApi.getAll();
      setProductAttributes(res.data);
    } catch (err) {
      setError("Failed to load product attributes. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
  if (!confirm("Are you sure you want to delete this product attribute?")) return;
  try {
    await productAttributeApi.delete(id);
    setProductAttributes(prev => prev.filter(pa => pa.id !== id)); // cập nhật ngay
    alert("Deleted successfully!");
  } catch (err) {
    console.error(err);
    alert("Failed to delete.");
  }
};


  if (loading) return <p className="text-center text-xl">Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Product Attributes</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <Link href="/dashboard/product-attributes/create" className="btn btn-primary mb-4">+ Add Product Attribute</Link>

      <div className="overflow-x-auto">
        <table className="table w-full border-collapse">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="py-3 px-4 text-left">Product</th>
              <th className="py-3 px-4 text-left">Attribute</th>
              <th className="py-3 px-4 text-left">Value</th>
              <th className="py-3 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600">
            {productAttributes.length > 0 ? (
              productAttributes.map(pa => (
                <tr key={pa.id} className="hover:bg-gray-50">
                  <td className="py-2 px-4">{pa.product?.name}</td>
                  <td className="py-2 px-4">{pa.attribute?.name}</td>
                  <td className="py-2 px-4">{pa.value}</td>
                  <td className="py-2 px-4 space-x-2">
                    <Link href={`/dashboard/product-attributes/${pa.id}/edit`} className="btn btn-sm btn-warning hover:bg-yellow-600 transition-colors">Edit</Link>
                    <button onClick={() => handleDelete(pa.id)} className="btn btn-sm btn-error hover:bg-red-600 transition-colors">Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center py-4 text-gray-500">No product attributes found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
