"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import comboApi from "@/lib/api/comboApi";
import productApi from "@/lib/api/productApi";

export default function CombosPage() {
  const [combos, setCombos] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);

  // Fetch combos only
  const fetchCombos = useCallback(async () => {
    try {
      setLoading(true);
      const res = await comboApi.getAll();
      setCombos(res.data.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load combos.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch products once
  const fetchProducts = useCallback(async () => {
    try {
      const res = await productApi.getAll();
      const map = {};
      res.data.data.forEach(p => {
        map[p.id] = p.name;
      });
      setProductsMap(map);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchCombos();
    fetchProducts();
  }, [fetchCombos, fetchProducts]);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this combo?")) return;
    try {
      setDeletingId(id);
      await comboApi.delete(id);
      fetchCombos();
    } catch (err) {
      console.error(err);
      setError("Failed to delete combo.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("vi-VN").format(price);

  if (loading) return <p>Loading combos...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Combos</h1>
        <Link href="/dashboard/combos/create" className="btn btn-primary">
          Add Combo
        </Link>
      </div>

      {combos.length === 0 ? (
        <p>No combos available.</p>
      ) : (
        <table className="table w-full">
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Status</th>
              <th>Items</th>
              <th className="w-32">Actions</th>
            </tr>
          </thead>
          <tbody>
            {combos.map(combo => (
              <tr key={combo.id}>
                <td>{combo.name}</td>
                <td>{formatPrice(combo.price)} ₫</td>
                <td>
                  <span className={combo.status ? "text-green-600" : "text-gray-400"}>
                    {combo.status ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  {combo.items?.length > 0 ? (
                    combo.items.map(item => (
                      <div key={item.product_id}>
                        {(productsMap[item.product_id] || "Unknown product")}
                        {" "}x {item.quantity}
                      </div>
                    ))
                  ) : (
                    <span className="text-gray-400">No items</span>
                  )}
                </td>
                <td className="space-x-2">
                  <Link
                    href={`/dashboard/combos/${combo.id}/edit`}
                    className="btn btn-sm btn-warning"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(combo.id)}
                    disabled={deletingId === combo.id}
                    className="btn btn-sm btn-error"
                  >
                    {deletingId === combo.id ? "Deleting..." : "Delete"}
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
