"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toppingApi from "@/lib/api/toppingApi";

export default function CreateToppingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [extraPrice, setExtraPrice] = useState("");
  const [status, setStatus] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!name) {
      setError("Name is required.");
      setLoading(false);
      return;
    }

    try {
      await toppingApi.create({
        name,
        extra_price: parseFloat(extraPrice) || 0,
        status: status ? 1 : 0
      });
      router.push("/dashboard/toppings");
    } catch (err) {
      console.error("Failed to create topping:", err);
      setError("Failed to create topping. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Create Topping</h1>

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

        <button type="submit" disabled={loading} className="btn btn-primary w-full">
          {loading ? "Creating..." : "Create Topping"}
        </button>
      </form>
    </div>
  );
}
