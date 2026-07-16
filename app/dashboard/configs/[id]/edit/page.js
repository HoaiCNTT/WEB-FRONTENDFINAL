"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import configApi from "@/lib/api/configApi";

export default function EditConfigPage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({
    key: "",
    value: "",
    type: "string",
    status: 1,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await configApi.get(id);

        setForm({
          key: res.data.key,
          value: res.data.value,
          type: res.data.type,
          status: Number(res.data.status),
        });
      } catch (err) {
        console.error("Failed to fetch config:", err);
        setError("Failed to load config.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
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
      await configApi.update(id, payload);

      router.push("/dashboard/configs");
    } catch (err) {
      console.error("Update failed:", err);
      setError(err.message || "Failed to update config.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-2xl font-bold mb-4">Edit Config</h1>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="key"
          value={form.key}
          disabled
          className="input input-bordered w-full bg-gray-100"
        />

        <textarea
          name="value"
          value={form.value}
          onChange={handleChange}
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
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
