"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import settingApi from "@/lib/api/settingApi";

export default function EditSettingPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [form, setForm] = useState({ name: "", value: "", type: "string", status: 1 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await settingApi.get(id);
        setForm({
          name: res.data.name,
          value: res.data.value,
          type: res.data.type,
          status: res.data.status,
        });
      } catch (error) {
        console.error("Failed to fetch setting:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await settingApi.update(id, form);
      router.push("/dashboard/settings");
    } catch (error) {
      console.error("Update failed:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Setting</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Name"
          required
          className="input input-bordered w-full"
        />
        <textarea
          name="value"
          value={form.value}
          onChange={handleChange}
          placeholder="Value"
          className="input input-bordered w-full"
        />
        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className="input input-bordered w-full"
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
          className="input input-bordered w-full"
        >
          <option value={1}>Active</option>
          <option value={0}>Inactive</option>
        </select>
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
