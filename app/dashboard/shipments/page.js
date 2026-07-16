"use client";

import { useEffect, useState } from "react";
import shipmentApi from "@/lib/api/shipmentApi";
import orderApi from "@/lib/api/orderApi";
import Link from "next/link";

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState([]);
  const [ordersMap, setOrdersMap] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [shipmentsRes, ordersRes] = await Promise.all([
        shipmentApi.getAll(),
        orderApi.getAll(), // Giả sử có orderApi để map tên order
      ]);

      setShipments(shipmentsRes.data);

      const map = {};
      ordersRes.data.forEach(o => map[o.id] = o.customer_name || `Order #${o.id}`);
      setOrdersMap(map);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this shipment?")) return;
    try {
      await shipmentApi.delete(id);
      setShipments(shipments.filter(s => s.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p>Loading shipments...</p>;

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Shipments</h1>
        <Link href="/dashboard/shipments/create" className="btn btn-primary">+ Create Shipment</Link>
      </div>

      {shipments.length === 0 ? (
        <p>No shipments available.</p>
      ) : (
        <table className="min-w-full border border-gray-300 table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Order</th>
              <th className="p-2 border">Shipper</th>
              <th className="p-2 border">Tracking</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shipments.map(s => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="p-2 border">{s.id}</td>
                <td className="p-2 border">{ordersMap[s.order_id] ?? s.order_id}</td>
                <td className="p-2 border">{s.shipper_name}</td>
                <td className="p-2 border">{s.tracking_number}</td>
                <td className="p-2 border">{s.status}</td>
                <td className="p-2 border space-x-2">
                  <Link href={`/dashboard/shipments/${s.id}/edit`} className="btn btn-sm btn-warning">Edit</Link>
                  <button onClick={() => handleDelete(s.id)} className="btn btn-sm btn-error">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
