"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import attributeApi from "@/lib/api/attributeApi";

export default function EditAttributePage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({
    name: "",
    type: "text",
    status: 1,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ✅ Fetch attribute data (chuẩn hóa response)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await attributeApi.get(id);

        console.log("Attribute detail:", res.data);

        const data = res.data?.data || res.data;

        setForm({
          name: data.name || "",
          type: data.type || "text",
          status: Number(data.status ?? 1),
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load attribute.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  // ✅ ép kiểu status về number
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: name === "status" ? Number(value) : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const payload = {
        name: form.name,
        type: form.type,
        status: form.status,
      };

      await attributeApi.update(id, payload);
      router.push("/dashboard/attributes");
    } catch (err) {
      console.error(err);
      setError("Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <p className="text-center py-10 text-gray-600">
        Loading attribute...
      </p>
    );

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Edit Attribute</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow max-w-lg space-y-4"
      >
        {error && (
          <p className="text-red-600 font-medium">{error}</p>
        )}

        <div>
          <label className="block font-medium mb-1">Name</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className="input input-bordered w-full"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Type</label>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="input input-bordered w-full"
          >
            <option value="text">Text</option>
            <option value="number">Number</option>
            <option value="color">Color</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="input input-bordered w-full"
          >
            <option value={1}>Active</option>
            <option value={0}>Inactive</option>
          </select>
        </div>

        <button
          type="submit"
          className={`btn btn-primary w-full ${
            saving ? "opacity-70 cursor-not-allowed" : ""
          }`}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
