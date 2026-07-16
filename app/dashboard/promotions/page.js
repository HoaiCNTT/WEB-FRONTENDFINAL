"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import promotionApi from "@/lib/api/promotionApi";
import productApi from "@/lib/api/productApi";

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [promotionsRes, productsRes] = await Promise.all([
        promotionApi.getAll(),
        productApi.getAll()
      ]);

      setPromotions(promotionsRes.data);

      const map = {};
      productsRes.data.forEach(p => map[p.id] = p.name);
      setProductsMap(map);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure to delete this promotion?")) return;
    try {
      await promotionApi.delete(id);
      // Optimistic update
      setPromotions((prev) => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p className="text-center py-4">Loading promotions...</p>;
  if (promotions.length === 0) return <p className="text-center py-4">No promotions available.</p>;

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Promotions</h1>
        <Link href="/dashboard/promotions/create" className="btn btn-primary">Add Promotion</Link>
      </div>

      <table className="min-w-full border border-gray-300 table-auto">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border text-left">Name</th>
            <th className="p-2 border text-left">Discount Amount</th>
            <th className="p-2 border text-left">Discount %</th>
            <th className="p-2 border text-left">Status</th>
            <th className="p-2 border text-left">Products</th>
            <th className="p-2 border text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {promotions.map(promo => (
            <tr key={promo.id} className="hover:bg-gray-50">
              <td className="p-2 border">{promo.name}</td>
              <td className="p-2 border">{promo.discount_amount ?? "-"}</td>
              <td className="p-2 border">{promo.discount_percent ?? "-"}</td>
              <td className="p-2 border">{promo.status ? "Active" : "Inactive"}</td>
              <td className="p-2 border">
                {promo.products?.length > 0 
                  ? promo.products.map(item => <div key={item.id}>{productsMap[item.id] ?? "N/A"}</div>)
                  : "N/A"
                }
              </td>
              <td className="p-2 border space-x-2">
                <Link href={`/dashboard/promotions/${promo.id}/edit`} className="btn btn-sm btn-warning">Edit</Link>
                <button onClick={() => handleDelete(promo.id)} className="btn btn-sm btn-error">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
