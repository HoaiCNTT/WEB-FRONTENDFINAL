"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import toppingApi from "@/lib/api/toppingApi";

export default function EditToppingPage() {
  const router = useRouter();
  const { id } = useParams();
  const [name, setName] = useState("");
  const [extraPrice, setExtraPrice] = useState("");
  const [status, setStatus] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTopping = async () => {
      try {
        const res = await toppingApi.get(id);
        setName(res.data.name);
        setExtraPrice(res.data.extra_price);
        setStatus(res.data.status === 1);
      } catch (err) {
        console.error("Failed to fetch topping:", err);
        setError("Failed to load topping data.");
      } finally {
        setLoading(false);
      }
    };
    fetchTopping();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    if (!name) {
      setError("Name is required.");
      setSaving(false);
      return;
    }

    try {
      await toppingApi.update(id, {
        name,
        extra_price: parseFloat(extraPrice) || 0,
        status: status ? 1 : 0
      });
      router.push("/dashboard/toppings");
    } catch (err) {
      console.error("Failed to update topping:", err);
      setError("Failed to update topping. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading topping data...</p>;

  return (
    <div className="p-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Edit Topping</h1>

      {error && <p className="text-red-500 mb-2">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="input input-bordered w-full"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Extra Price</label>
          <input
            type="number"
            step="0.01"
            value={extraPrice}
            onChange={e => setExtraPrice(e.target.value)}
            className="input input-bordered w-full"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={status}
            onChange={e => setStatus(e.target.checked)}
            id="status"
          />
          <label htmlFor="status">Active</label>
        </div>

        <button type="submit" disabled={saving} className="btn btn-primary w-full">
          {saving ? "Saving..." : "Update Topping"}
        </button>
      </form>
    </div>
  );
}
