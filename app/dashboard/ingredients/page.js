"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ingredientApi from "@/lib/api/ingredientApi";

export default function IngredientsPage() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await ingredientApi.getAll();
      setIngredients(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load ingredients. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this ingredient?")) return;

    try {
      setDeletingId(id);
      setError(null);

      await ingredientApi.delete(id);

      setIngredients((prev) => prev.filter((ing) => ing.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete ingredient. Please try again later.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <p>Loading ingredients...</p>;

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Ingredients</h1>
        <Link href="/dashboard/ingredients/create" className="btn btn-primary">
          Add Ingredient
        </Link>
      </div>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      {ingredients.length === 0 ? (
        <p className="text-gray-500">No ingredients found.</p>
      ) : (
        <table className="table w-full">
          <thead>
            <tr>
              <th>Name</th>
              <th>Unit</th>
              <th>Cost</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ingredients.map((ing) => (
              <tr key={ing.id}>
                <td>{ing.name}</td>
                <td>{ing.unit}</td>
                <td>{Number(ing.cost).toLocaleString()}</td>
                <td className="space-x-2">
                  <Link
                    href={`/dashboard/ingredients/${ing.id}/edit`}
                    className="btn btn-sm btn-warning"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(ing.id)}
                    disabled={deletingId === ing.id}
                    className={`btn btn-sm btn-error ${
                      deletingId === ing.id ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {deletingId === ing.id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
