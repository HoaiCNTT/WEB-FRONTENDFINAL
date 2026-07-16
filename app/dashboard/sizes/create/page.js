"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import sizeApi from "@/lib/api/sizeApi";

export default function CreateSizePage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", extra_price: 0, status: 1 });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await sizeApi.create(form);
      router.push("/dashboard/sizes");
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Add Size</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <input name="name" value={form.name} onChange={handleChange} placeholder="Size name" className="input input-bordered w-full" required/>
        <input type="number" step="0.01" name="extra_price" value={form.extra_price} onChange={handleChange} placeholder="Extra Price" className="input input-bordered w-full"/>
        <select name="status" value={form.status} onChange={handleChange} className="input input-bordered w-full">
          <option value={1}>Active</option>
          <option value={0}>Inactive</option>
        </select>
        <button type="submit" disabled={saving} className="btn btn-primary">{saving ? "Saving..." : "Add Size"}</button>
      </form>
    </div>
  );
}
