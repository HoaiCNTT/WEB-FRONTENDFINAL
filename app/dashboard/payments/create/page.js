"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import paymentApi from "@/lib/api/paymentApi";
import orderApi from "@/lib/api/orderApi";

export default function CreatePaymentPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    order_id: "",
    method: "cod",
    amount: 0,
    note: "",
    transaction_id: "",
    meta: ""
  });

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await orderApi.getAll();
        setOrders(res.data || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load orders.");
      }
    };
    fetchOrders();
  }, []);

  const handleOrderChange = (e) => {
    const orderId = e.target.value;
    const order = orders.find(o => String(o.id) === orderId);

    setForm({
      ...form,
      order_id: orderId,
      amount: order ? order.total : 0
    });
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    let metaParsed = null;
    if (form.meta) {
      try {
        metaParsed = JSON.parse(form.meta);
      } catch {
        setError("Meta must be valid JSON.");
        return;
      }
    }

    try {
      await paymentApi.create({
        order_id: form.order_id,
        method: form.method,
        amount: form.amount,
        note: form.note,
        transaction_id: form.transaction_id,
        meta: metaParsed,
        status: "pending" // 🔒 force pending
      });

      router.push("/dashboard/payments");
    } catch (err) {
      console.error(err);
      setError("Failed to create payment.");
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Create Payment</h1>

      {error && <p className="text-red-500 mb-3">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="font-bold">Order</label>
          <select
            name="order_id"
            value={form.order_id}
            onChange={handleOrderChange}
            required
            className="w-full border p-2"
          >
            <option value="">Select Order</option>
            {orders.map(o => (
              <option key={o.id} value={o.id}>
                Order #{o.id} — Total: {o.total}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold">Method</label>
          <select
            name="method"
            value={form.method}
            onChange={handleChange}
            className="w-full border p-2"
          >
            <option value="cod">COD</option>
            <option value="vnpay">VNPay</option>
            <option value="momo">MoMo</option>
            <option value="credit_card">Credit Card</option>
          </select>
        </div>

        <div>
          <label className="font-bold">Amount</label>
          <input
            type="number"
            value={form.amount}
            disabled
            className="w-full border p-2 bg-gray-100"
          />
        </div>

        <div>
          <label className="font-bold">Transaction ID</label>
          <input
            name="transaction_id"
            value={form.transaction_id}
            onChange={handleChange}
            className="w-full border p-2"
          />
        </div>

        <div>
          <label className="font-bold">Note</label>
          <textarea
            name="note"
            value={form.note}
            onChange={handleChange}
            className="w-full border p-2"
          />
        </div>

        <div>
          <label className="font-bold">Meta (JSON)</label>
          <textarea
            name="meta"
            value={form.meta}
            onChange={handleChange}
            className="w-full border p-2"
            placeholder='{"bank":"VCB"}'
          />
        </div>

        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Create Payment
        </button>
      </form>
    </div>
  );
}
