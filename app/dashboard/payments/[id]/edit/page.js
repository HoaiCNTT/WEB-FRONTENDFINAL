"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import paymentApi from "@/lib/api/paymentApi";

export default function EditPaymentPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        const res = await paymentApi.get(id);
        setForm({
          ...res.data,
          meta: res.data.meta ? JSON.stringify(res.data.meta, null, 2) : ""
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load payment.");
      } finally {
        setLoading(false);
      }
    };
    fetchPayment();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (!form) return <p>Payment not found</p>;

  const isLocked = ["refunded", "failed"].includes(form.status);

  const allowedStatusTransitions = {
    pending: ["pending", "paid", "failed"],
    paid: ["paid", "refunded"],
    refunded: ["refunded"],
    failed: ["failed"]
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
      await paymentApi.update(id, {
        method: form.method,
        status: form.status,
        note: form.note,
        transaction_id: form.transaction_id,
        meta: metaParsed
        // ❌ amount NOT allowed
      });

      router.push("/dashboard/payments");
    } catch (err) {
      console.error(err);
      setError("Failed to update payment.");
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Payment #{id}</h1>

      {error && <p className="text-red-500 mb-3">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="font-bold">Method</label>
          <select
            name="method"
            value={form.method}
            onChange={handleChange}
            disabled={isLocked}
            className="w-full border p-2"
          >
            <option value="cod">COD</option>
            <option value="vnpay">VNPay</option>
            <option value="momo">MoMo</option>
            <option value="credit_card">Credit Card</option>
          </select>
        </div>

        <div>
          <label className="font-bold">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            disabled={isLocked}
            className="w-full border p-2"
          >
            {allowedStatusTransitions[form.status].map(s => (
              <option key={s} value={s}>
                {s.toUpperCase()}
              </option>
            ))}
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
            value={form.transaction_id || ""}
            onChange={handleChange}
            disabled={isLocked}
            className="w-full border p-2"
          />
        </div>

        <div>
          <label className="font-bold">Note</label>
          <textarea
            name="note"
            value={form.note || ""}
            onChange={handleChange}
            disabled={isLocked}
            className="w-full border p-2"
          />
        </div>

        <div>
          <label className="font-bold">Meta (JSON)</label>
          <textarea
            name="meta"
            value={form.meta}
            onChange={handleChange}
            disabled={isLocked}
            className="w-full border p-2"
          />
        </div>

        {!isLocked && (
          <button
            type="submit"
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Update Payment
          </button>
        )}

        {isLocked && (
          <p className="text-gray-500 italic">
            This payment is locked and cannot be modified.
          </p>
        )}
      </form>
    </div>
  );
}
