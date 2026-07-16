'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import attributeApi from "@/lib/api/attributeApi";

export default function CreateAttributePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    type: "text",
    status: 1,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      // ✅ ép kiểu status về number (tránh backend reject)
      [name]: name === "status" ? Number(value) : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      // ✅ đảm bảo payload đúng DB
      const payload = {
        name: form.name,
        type: form.type,
        status: form.status,
      };

      await attributeApi.create(payload);
      router.push("/dashboard/attributes");
    } catch (err) {
      console.error(err);
      setError("Failed to save attribute. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Add Attribute</h1>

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
            placeholder="Enter attribute name"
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
          {saving ? "Saving..." : "Add Attribute"}
        </button>
      </form>
    </div>
  );
}
