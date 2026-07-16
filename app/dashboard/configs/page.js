"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import configApi from "@/lib/api/configApi";

export default function ConfigsPage() {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await configApi.getAll();
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
        ? res.data
        : [];

      setConfigs(list);
    } catch (err) {
      console.error("Failed to fetch configs:", err);
      setError("Failed to load configs.");
      setConfigs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this config?")) return;

    try {
      await configApi.delete(id);
      setConfigs(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
      setError("Failed to delete config.");
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Configs</h1>
        <Link href="/dashboard/configs/create" className="btn btn-primary">
          + Create Config
        </Link>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600 mb-4">{error}</p>}

      {!loading && !error && configs.length === 0 && (
        <p>No configs found.</p>
      )}

      {!loading && configs.length > 0 && (
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Key</th>
              <th className="p-2 border">Value</th>
              <th className="p-2 border">Type</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {configs.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="p-2 border">{c.id}</td>
                <td className="p-2 border font-mono">{c.key}</td>
                <td className="p-2 border max-w-xs truncate">
                  {c.value ?? "-"}
                </td>
                <td className="p-2 border">{c.type}</td>
                <td className="p-2 border">
                  {Number(c.status) === 1 ? "Active" : "Inactive"}
                </td>
                <td className="p-2 border space-x-2">
                  <Link
                    href={`/dashboard/configs/${c.id}/edit`}
                    className="text-blue-600 hover:underline"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(c.id)}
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
