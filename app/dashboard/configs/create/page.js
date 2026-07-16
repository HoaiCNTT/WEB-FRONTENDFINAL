"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import configApi from "@/lib/api/configApi";

export default function CreateConfigPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    key: "",
    value: "",
    type: "string",
    status: 1,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: name === "status" ? Number(value) : value,
    }));
  };

  const normalizePayload = () => {
    const key = form.key.trim();
    if (!key) throw new Error("Key is required.");

    let value = form.value;

    if (form.type === "int") {
      if (isNaN(value)) throw new Error("Value must be an integer.");
      value = Number(value);
    }

    if (form.type === "bool") {
      value = value === "true" || value === true;
    }

    if (form.type === "json") {
      try {
        JSON.parse(value);
      } catch {
        throw new Error("Invalid JSON value.");
      }
    }

    return {
      key,
      value,
      type: form.type,
      status: Number(form.status),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);

      const payload = normalizePayload();
      await configApi.create(payload);

      router.push("/dashboard/configs");
    } catch (err) {
      console.error("Create failed:", err);
      setError(err.message || "Failed to create config.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-2xl font-bold mb-4">Create Config</h1>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="key"
          value={form.key}
          onChange={handleChange}
          placeholder="Key"
          required
          disabled={saving}
          className="input input-bordered w-full"
        />

        <textarea
          name="value"
          value={form.value}
          onChange={handleChange}
          placeholder="Value"
          disabled={saving}
          className="textarea textarea-bordered w-full"
        />

        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          disabled={saving}
          className="select select-bordered w-full"
        >
          <option value="string">String</option>
          <option value="int">Integer</option>
          <option value="json">JSON</option>
          <option value="bool">Boolean</option>
        </select>

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          disabled={saving}
          className="select select-bordered w-full"
        >
          <option value={1}>Active</option>
          <option value={0}>Inactive</option>
        </select>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary w-full"
        >
          {saving ? "Creating..." : "Create Config"}
        </button>
      </form>
    </div>
  );
}
