"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import cartApi from "@/lib/api/cartApi";
import userApi from "@/lib/api/userApi";

export default function CartsPage() {
  const [carts, setCarts] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setError("");
      setLoading(true);

      // ✅ fetch song song
      const [cartRes, userRes] = await Promise.all([
        cartApi.getAll(),
        userApi.getAll(),
      ]);

      setCarts(cartRes.data || []);

      const map = {};
      (userRes.data || []).forEach((u) => {
        map[u.id] = u.name || u.email || `User #${u.id}`;
      });
      setUsersMap(map);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch carts data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this cart?")) return;

    try {
      setDeleting(id);
      await cartApi.delete(id);

      // ✅ không refetch toàn bộ
      setCarts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete cart.");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return <p className="p-6 text-gray-600">Loading carts...</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Carts</h1>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 border">User</th>
              <th className="p-3 border text-right">Total</th>
              <th className="p-3 border">Created At</th>
              <th className="p-3 border text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {carts.map((cart) => (
              <tr key={cart.id} className="hover:bg-gray-50">
                <td className="p-3 border">
                  {usersMap[cart.user_id] || "Unknown user"}
                </td>

                <td className="p-3 border text-right">
                  {Number(cart.total).toLocaleString()}
                </td>

                <td className="p-3 border">
                  {cart.created_at
                    ? new Date(cart.created_at).toLocaleString()
                    : "-"}
                </td>

                <td className="p-3 border text-center space-x-2">
                  <Link
                    href={`/dashboard/carts/${cart.id}`}
                    className="btn btn-sm btn-info"
                  >
                    View
                  </Link>

                  <button
                    onClick={() => handleDelete(cart.id)}
                    disabled={deleting === cart.id}
                    className={`btn btn-sm btn-error ${
                      deleting === cart.id
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    {deleting === cart.id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}

            {carts.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-gray-500">
                  No carts available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
