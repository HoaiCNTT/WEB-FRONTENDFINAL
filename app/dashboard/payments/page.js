"use client";

import { useEffect, useState } from "react";
import paymentApi from "@/lib/api/paymentApi";
import Link from "next/link";

const PAYMENT_STATUS = {
  0: "Pending",
  1: "Paid",
  2: "Failed",
  3: "Refunded",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPayments = async () => {
    try {
      const res = await paymentApi.getAll();
      setPayments(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load payments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Payments</h1>

      {error && <p className="text-red-500 mb-2">{error}</p>}

      <table className="table w-full">
        <thead>
          <tr>
            <th>ID</th>
            <th>Order ID</th>
            <th>Method</th>
            <th>Status</th>
            <th>Amount</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payments.length > 0 ? (
            payments.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.order_id}</td>
                <td>{p.method}</td>
                <td>
                  {PAYMENT_STATUS[p.status] || "Unknown"}
                </td>
                <td>{p.amount}</td>
                <td className="space-x-2">
                  <Link
                    href={`/dashboard/payments/${p.id}`}
                    className="text-green-600"
                  >
                    View
                  </Link>
                  <Link
                    href={`/dashboard/payments/${p.id}/edit`}
                    className="text-blue-500"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={6}
                className="text-center text-gray-500 py-4"
              >
                No payments found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <Link
        href="/dashboard/payments/create"
        className="mt-4 inline-block bg-blue-500 text-white px-4 py-2 rounded"
      >
        Create Payment
      </Link>
    </div>
  );
}
