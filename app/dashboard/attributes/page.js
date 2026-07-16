'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import attributeApi from "@/lib/api/attributeApi";
import DashboardTable from "@/components/DashboardTable";

export default function AttributesPage() {
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await attributeApi.getAll();

      // ✅ Chuẩn hóa response giống Products
      console.log("Attribute API response:", res.data);

      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];

      setAttributes(list);
    } catch (err) {
      console.error(err);
      setAttributes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this attribute?")) return;
    try {
      await attributeApi.delete(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { header: "Name", key: "name" },
    { header: "Type", key: "type" },
    {
      header: "Status",
      key: "status",
      render: (row) => (
        <span
          className={
            row.status === 1
              ? "text-green-600 font-semibold"
              : "text-gray-500"
          }
        >
          {row.status === 1 ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div className="flex gap-2">
          <Link
            href={`/dashboard/attributes/${row.id}/edit`}
            className="btn btn-sm btn-warning"
          >
            Edit
          </Link>
          <button
            onClick={() => handleDelete(row.id)}
            className="btn btn-sm btn-error"
          >
            Delete
          </button>
          <Link
            href={`/dashboard/product-attributes?attribute_id=${row.id}`}
            className="btn btn-sm btn-info"
          >
            Manage Products
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Attributes</h1>
        <Link
          href="/dashboard/attributes/create"
          className="btn btn-primary"
        >
          Add Attribute
        </Link>
      </div>

      <DashboardTable
        columns={columns}
        data={Array.isArray(attributes) ? attributes : []} // ✅ an toàn tuyệt đối
        loading={loading}
        noDataText="No attributes found."
      />
    </div>
  );
}
