"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import sizeApi from "@/lib/api/sizeApi";

export default function EditSizePage() {
  const router = useRouter();
  const { id } = useParams();
  const [form, setForm] = useState({ name: "", extra_price: 0, status: 1 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await sizeApi.get(id);
        setForm({
          name: res.data.name,
          extra_price: res.data.extra_price,
          status: res.data.status,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({...form, [name]: name === "extra_price" ? Number(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await sizeApi.update(id, form);
      router.push("/dashboard/sizes");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4 max-w-md">
      <h1 className="text-2xl font-bold mb-4">Edit Size</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input 
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Size Name"
          className="input input-bordered w-full"
          required
        />
        <input 
          name="extra_price"
          type="number"
          value={form.extra_price}
          onChange={handleChange}
          placeholder="Extra Price"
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
        <button type="submit" disabled={saving} className="btn btn-primary w-full">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
