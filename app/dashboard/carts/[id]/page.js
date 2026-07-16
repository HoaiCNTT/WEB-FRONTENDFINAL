"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import cartApi from "@/lib/api/cartApi";
import productApi from "@/lib/api/productApi";
import sizeApi from "@/lib/api/sizeApi";

export default function CartDetailPage() {
  const { id } = useParams();

  const [cart, setCart] = useState(null);
  const [productsMap, setProductsMap] = useState({});
  const [sizesMap, setSizesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setError("");
      setLoading(true);

      // ✅ fetch song song
      const [cartRes, productRes, sizeRes] = await Promise.all([
        cartApi.get(id),
        productApi.getAll(),
        sizeApi.getAll(),
      ]);

      setCart(cartRes.data);

      const prodMap = {};
      (productRes.data || []).forEach((p) => {
        prodMap[p.id] = p.name || `Product #${p.id}`;
      });
      setProductsMap(prodMap);

      const sizeMap = {};
      (sizeRes.data || []).forEach((s) => {
        sizeMap[s.id] = s.name || `Size #${s.id}`;
      });
      setSizesMap(sizeMap);
    } catch (err) {
      console.error("Error fetching cart detail:", err);
      setError("Failed to load cart details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (loading) {
    return <p className="p-6 text-gray-600">Loading cart details...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-600">{error}</p>;
  }

  if (!cart) {
    return <p className="p-6">Cart not found.</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Cart #{cart.id}</h1>

      {/* Cart info */}
      <div className="mb-6 space-y-1">
        <p>
          <strong>User ID:</strong> {cart.user_id}
        </p>
        <p>
          <strong>Total:</strong>{" "}
          {Number(cart.total || 0).toLocaleString()}
        </p>
        <p>
          <strong>Created At:</strong>{" "}
          {cart.created_at
            ? new Date(cart.created_at).toLocaleString()
            : "-"}
        </p>
      </div>

      {/* Items */}
      <h2 className="text-2xl font-semibold mb-3">Items</h2>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 border">Product</th>
              <th className="p-3 border">Size</th>
              <th className="p-3 border text-right">Price</th>
              <th className="p-3 border text-center">Qty</th>
              <th className="p-3 border text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {cart.items && cart.items.length > 0 ? (
              cart.items.map((item) => {
                const price = Number(item.price || 0);
                const qty = Number(item.quantity || 0);

                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-3 border">
                      {productsMap[item.product_id] || "Unknown product"}
                    </td>
                    <td className="p-3 border">
                      {item.size_id
                        ? sizesMap[item.size_id] || "Unknown size"
                        : "No size"}
                    </td>
                    <td className="p-3 border text-right">
                      {price.toLocaleString()}
                    </td>
                    <td className="p-3 border text-center">{qty}</td>
                    <td className="p-3 border text-right">
                      {(price * qty).toLocaleString()}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="p-6 text-center text-gray-500"
                >
                  No items in this cart.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
