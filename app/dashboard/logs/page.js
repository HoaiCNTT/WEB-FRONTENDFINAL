"use client";

import { useEffect, useState } from "react";
import logApi from "@/lib/api/logApi";

export default function LogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await logApi.getAll();
      setLogs(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this log?")) return;

    try {
      setDeletingId(id);
      await logApi.delete(id);
      setLogs((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete log.");
    } finally {
      setDeletingId(null);
    }
  };

  const levelColor = (level) => {
    switch (level) {
      case "error":
        return "text-red-600 font-semibold";
      case "warn":
        return "text-yellow-600 font-semibold";
      case "info":
        return "text-blue-600";
      default:
        return "";
    }
  };

  if (loading) return <p>Loading logs...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Logs</h1>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      {logs.length === 0 ? (
        <p>No logs available.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>ID</th>
                <th>Level</th>
                <th>Message</th>
                <th>Context</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{l.id}</td>
                  <td className={levelColor(l.level)}>
                    {l.level?.toUpperCase()}
                  </td>
                  <td className="max-w-md truncate" title={l.message}>
                    {l.message}
                  </td>
                  <td>
                    <details className="cursor-pointer">
                      <summary className="text-blue-500">View</summary>
                      <pre className="mt-2 max-h-48 overflow-auto text-xs bg-gray-100 p-2 rounded">
                        {JSON.stringify(l.context || {}, null, 2)}
                      </pre>
                    </details>
                  </td>
                  <td>
                    {l.created_at
                      ? new Date(l.created_at).toLocaleString()
                      : "-"}
                  </td>
                  <td>
                    <button
                      onClick={() => handleDelete(l.id)}
                      disabled={deletingId === l.id}
                      className="text-red-500 disabled:opacity-50"
                    >
                      {deletingId === l.id ? "Deleting..." : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
