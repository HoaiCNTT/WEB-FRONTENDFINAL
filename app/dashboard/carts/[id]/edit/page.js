"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import cartApi from "@/lib/api/cartApi";
import userApi from "@/lib/api/userApi";
import productApi from "@/lib/api/productApi";
import sizeApi from "@/lib/api/sizeApi";

export default function EditCartPage() {
  const { id } = useParams();
  const router = useRouter();

  const [cart, setCart] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [sizes, setSizes] = useState([]);

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cartRes, userRes, productRes, sizeRes] = await Promise.all([
          cartApi.get(id),
          userApi.getAll(),
          productApi.getAll(),
          sizeApi.getAll()
        ]);

        setCart(cartRes.data);
        setUsers(userRes.data);
        setProducts(productRes.data);
        setSizes(sizeRes.data);
      } catch (err) {
        console.error(err);
        alert("Failed to load cart data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const updateItem = (index, field, value) => {
    const items = [...cart.items];
    items[index][field] = value;
    setCart({ ...cart, items });
  };

  const removeItem = (index) => {
    if (!confirm("Remove this item?")) return;
    const items = cart.items.filter((_, i) => i !== index);
    setCart({ ...cart, items });
  };

  const calculateTotal = () =>
    cart.items.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0
    );

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      await cartApi.update(id, {
        user_id: cart.user_id,
        items: cart.items.map(i => ({
          id: i.id,
          product_id: i.product_id,
          size_id: i.size_id,
          price: Number(i.price),
          quantity: Number(i.quantity)
        }))
      });

      router.push(`/dashboard/carts/${id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to update cart");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-6">Loading...</p>;
  if (!cart) return <p className="p-6">Cart not found</p>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Edit Cart #{id}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* User */}
        <div>
          <label className="font-medium block mb-1">User</label>
          <select
            value={cart.user_id}
            onChange={(e) => setCart({ ...cart, user_id: e.target.value })}
            className="input input-bordered w-full"
          >
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>

        {/* Items */}
        <div>
          <h2 className="text-xl font-semibold mb-3">Items</h2>

          <table className="min-w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Product</th>
                <th className="p-2 border">Size</th>
                <th className="p-2 border">Price</th>
                <th className="p-2 border">Qty</th>
                <th className="p-2 border">Subtotal</th>
                <th className="p-2 border"></th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map((item, index) => (
                <tr key={item.id}>
                  <td className="p-2 border">
                    <select
                      value={item.product_id}
                      onChange={e => updateItem(index, "product_id", e.target.value)}
                      className="input input-bordered w-full"
                    >
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </td>

                  <td className="p-2 border">
                    <select
                      value={item.size_id || ""}
                      onChange={e => updateItem(index, "size_id", e.target.value)}
                      className="input input-bordered w-full"
                    >
                      <option value="">No size</option>
                      {sizes.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </td>

                  <td className="p-2 border">
                    <input
                      type="number"
                      value={item.price}
                      onChange={e => updateItem(index, "price", e.target.value)}
                      className="input input-bordered w-full"
                    />
                  </td>

                  <td className="p-2 border">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={e => updateItem(index, "quantity", e.target.value)}
                      className="input input-bordered w-full"
                    />
                  </td>

                  <td className="p-2 border">
                    ${(item.price * item.quantity).toFixed(2)}
                  </td>

                  <td className="p-2 border text-center">
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total */}
        <div className="text-right font-bold text-lg">
          Total: ${calculateTotal().toFixed(2)}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary w-full"
        >
          {saving ? "Saving..." : "Save Cart"}
        </button>
      </form>
    </div>
  );
}
