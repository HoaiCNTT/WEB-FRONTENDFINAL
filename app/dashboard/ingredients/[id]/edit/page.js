"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import ingredientApi from "@/lib/api/ingredientApi";

export default function EditIngredientPage() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState({
    name: "",
    unit: "",
    cost: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await ingredientApi.get(id);
        setForm({
          name: res.data.name ?? "",
          unit: res.data.unit ?? "",
          cost: res.data.cost?.toString() ?? ""
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load ingredient.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const payload = {
      name: form.name.trim(),
      unit: form.unit.trim(),
      cost: Number(form.cost)
    };

    // Validation
    if (!payload.name) {
      setError("Ingredient name is required.");
      return;
    }

    if (Number.isNaN(payload.cost) || payload.cost < 0) {
      setError("Please enter a valid cost.");
      return;
    }

    try {
      setSaving(true);
      await ingredientApi.update(id, payload);
      router.push("/dashboard/ingredients");
    } catch (err) {
      console.error(err);
      setError("Failed to update ingredient. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Ingredient</h1>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Name"
          className="input input-bordered w-full"
          required
          disabled={saving}
        />

        <input
          type="text"
          name="unit"
          value={form.unit}
          onChange={handleChange}
          placeholder="Unit"
          className="input input-bordered w-full"
          disabled={saving}
        />

        <input
          type="number"
          step="0.01"
          name="cost"
          value={form.cost}
          onChange={handleChange}
          placeholder="Cost"
          className="input input-bordered w-full"
          disabled={saving}
        />

        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
