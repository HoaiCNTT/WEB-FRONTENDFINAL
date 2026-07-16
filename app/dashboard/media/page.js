"use client";

import { useEffect, useState } from "react";
import mediaApi from "@/lib/api/mediaApi";
import Link from "next/link";

export default function MediaPage() {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await mediaApi.getAll();
      setMediaList(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load media.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this media?")) return;

    try {
      setDeletingId(id);
      await mediaApi.delete(id);
      setMediaList((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete media.");
    } finally {
      setDeletingId(null);
    }
  };

  const statusBadge = (status) =>
    status ? (
      <span className="text-green-600 font-medium">Active</span>
    ) : (
      <span className="text-gray-500">Inactive</span>
    );

  if (loading) return <p>Loading media...</p>;

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Media</h1>
        <Link
          href="/dashboard/media/create"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Create Media
        </Link>
      </div>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      {mediaList.length === 0 ? (
        <p>No media found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>File</th>
                <th>Sort</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mediaList.map((media) => (
                <tr key={media.id}>
                  <td>{media.id}</td>
                  <td className="max-w-xs truncate" title={media.name}>
                    {media.name}
                  </td>
                  <td>{media.type}</td>
                  <td>
                    {media.type === "image" ? (
                      <img
                        src={media.file_path}
                        alt={media.name}
                        className="w-20 h-20 object-cover rounded border"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.png";
                        }}
                      />
                    ) : (
                      <a
                        href={media.file_path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 underline"
                      >
                        View file
                      </a>
                    )}
                  </td>
                  <td>{media.sort_order}</td>
                  <td>{statusBadge(media.status)}</td>
                  <td className="space-x-2">
                    <Link
                      href={`/dashboard/media/${media.id}/edit`}
                      className="text-blue-500"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(media.id)}
                      disabled={deletingId === media.id}
                      className="text-red-500 disabled:opacity-50"
                    >
                      {deletingId === media.id ? "Deleting..." : "Delete"}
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
