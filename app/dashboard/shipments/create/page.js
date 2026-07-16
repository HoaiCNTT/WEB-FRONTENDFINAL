"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import shipmentApi from "@/lib/api/shipmentApi";
import orderApi from "@/lib/api/orderApi";

export default function CreateShipmentPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    order_id: "",
    shipper_name: "",
    tracking_number: "",
    status: ""
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await orderApi.getAll();
        setOrders(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchOrders();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({...form, [name]: value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await shipmentApi.create(form);
      router.push("/dashboard/shipments");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Create Shipment</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <select
          name="order_id"
          value={form.order_id}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
        >
          <option value="">Select Order</option>
          {orders.map(o => (
            <option key={o.id} value={o.id}>{o.customer_name || `Order #${o.id}`}</option>
          ))}
        </select>

        <input
          type="text"
          name="shipper_name"
          value={form.shipper_name}
          onChange={handleChange}
          placeholder="Shipper Name"
          className="input input-bordered w-full"
          required
        />

        <input
          type="text"
          name="tracking_number"
          value={form.tracking_number}
          onChange={handleChange}
          placeholder="Tracking Number"
          className="input input-bordered w-full"
          required
        />

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
        >
          <option value="">Select Status</option>
          <option value="pending">Pending</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Create Shipment"}
        </button>
      </form>
    </div>
  );
}
