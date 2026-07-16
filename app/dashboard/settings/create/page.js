"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import settingApi from "@/lib/api/settingApi";

export default function EditSettingPage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({
    name: "",
    value: "",
    type: "",
    status: 1,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSetting = async () => {
      try {
        const res = await settingApi.get(id);
        setForm({
          name: res.data.name,
          value: res.data.value,
          type: res.data.type,
          status: res.data.status,
        });
      } catch (error) {
        console.error("Failed to load setting:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSetting();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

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

  if (loading) return <p>Loading setting...</p>;

  return (
    <div className="p-4 max-w-md">
      <h1 className="text-2xl font-bold mb-4">Edit Setting</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Name"
          className="input input-bordered w-full"
          required
        />
        <input
          type="text"
          name="value"
          value={form.value}
          onChange={handleChange}
          placeholder="Value"
          className="input input-bordered w-full"
          required
        />
        <input
          type="text"
          name="type"
          value={form.type}
          onChange={handleChange}
          placeholder="Type"
          className="input input-bordered w-full"
          required
        />
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="input input-bordered w-full"
        >
          <option value={1}>Active</option>
          <option value={0}>Inactive</option>
        </select>
        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
