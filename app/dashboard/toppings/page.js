"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import toppingApi from "@/lib/api/toppingApi";

export default function ToppingsPage() {
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await toppingApi.getAll();
      setToppings(res.data);
    } catch (err) {
      console.error("Failed to fetch toppings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    try {
      await toppingApi.delete(deleteId);
      setToppings(toppings.filter(t => t.id !== deleteId));
    } catch (err) {
      console.error("Failed to delete topping:", err);
    } finally {
      setShowConfirmModal(false);
      setDeleteId(null);
    }
  };

  const cancelDelete = () => {
    setShowConfirmModal(false);
    setDeleteId(null);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Toppings</h1>
        <Link href="/dashboard/toppings/create" className="btn btn-primary">
          + Add Topping
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center">
          <div className="spinner-border text-primary" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      ) : (
        <table className="min-w-full border border-gray-300 table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border text-left">ID</th>
              <th className="p-2 border text-left">Name</th>
              <th className="p-2 border text-left">Extra Price</th>
              <th className="p-2 border text-left">Status</th>
              <th className="p-2 border text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {toppings.map(t => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="p-2 border">{t.id}</td>
                <td className="p-2 border">{t.name}</td>
                <td className="p-2 border">{t.extra_price}</td>
                <td className="p-2 border">{t.status ? "Active" : "Inactive"}</td>
                <td className="p-2 border space-x-2">
                  <Link
                    href={`/dashboard/toppings/${t.id}/edit`}
                    className="text-blue-600 hover:underline"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(t.id)}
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

      {/* Modal xác nhận xóa */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-1/3">
            <h2 className="text-xl mb-4">Are you sure you want to delete this topping?</h2>
            <div className="flex justify-end space-x-4">
              <button onClick={cancelDelete} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={confirmDelete} className="btn btn-danger">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
