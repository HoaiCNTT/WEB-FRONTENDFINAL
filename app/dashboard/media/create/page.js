"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import mediaApi from "@/lib/api/mediaApi";

export default function CreateMediaPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    file_path: "",
    type: "image",
    sort_order: 0,
    status: 1
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]:
        name === "status" || name === "sort_order"
          ? Number(value)
          : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.file_path) {
      setError("File path is required.");
      return;
    }

    try {
      setSaving(true);
      await mediaApi.create(form);
      router.push("/dashboard/media");
    } catch (err) {
      console.error(err);
      setError("Failed to create media.");
    } finally {
      setSaving(false);
    }
  };

  const showPreview =
    form.type === "image" && form.file_path;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Create Media</h1>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block mb-1">Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full border p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1">File Path / URL</label>
          <input
            name="file_path"
            value={form.file_path}
            onChange={handleChange}
            className="w-full border p-2"
            required
          />
        </div>

        {showPreview && (
          <div>
            <label className="block mb-1">Preview</label>
            <img
              src={form.file_path}
              alt="Preview"
              className="w-32 h-32 object-cover border rounded"
              onError={(e) => {
                e.currentTarget.src = "/placeholder.png";
              }}
            />
          </div>
        )}

        <div>
          <label className="block mb-1">Type</label>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="w-full border p-2"
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
            <option value="file">File</option>
          </select>
        </div>

        <div>
          <label className="block mb-1">Sort Order</label>
          <input
            type="number"
            name="sort_order"
            value={form.sort_order}
            onChange={handleChange}
            className="w-full border p-2"
          />
        </div>

        <div>
          <label className="block mb-1">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full border p-2"
          >
            <option value={1}>Active</option>
            <option value={0}>Inactive</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {saving ? "Creating..." : "Create"}
        </button>
      </form>
    </div>
  );
}
