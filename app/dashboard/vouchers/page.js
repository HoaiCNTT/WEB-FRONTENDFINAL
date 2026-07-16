"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import voucherApi from "@/lib/api/voucherApi";
import productApi from "@/lib/api/productApi";

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteVoucherId, setDeleteVoucherId] = useState(null);

  // Fetch vouchers và products
  const fetchData = async () => {
    setLoading(true);
    try {
      const [vouchersRes, productsRes] = await Promise.all([
        voucherApi.getAll(),
        productApi.getAll()
      ]);
      setVouchers(vouchersRes.data);

      const map = {};
      productsRes.data.forEach(p => (map[p.id] = p.name));
      setProductsMap(map);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Xử lý xóa voucher
  const handleDelete = (id) => {
    setDeleteVoucherId(id);
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteVoucherId) return;
    try {
      setLoading(true);
      await voucherApi.delete(deleteVoucherId);
      setVouchers(vouchers.filter(v => v.id !== deleteVoucherId));
    } catch (err) {
      console.error(err);
    } finally {
      setShowConfirmModal(false);
      setDeleteVoucherId(null);
      setLoading(false);
    }
  };

  const cancelDelete = () => {
    setShowConfirmModal(false);
    setDeleteVoucherId(null);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Vouchers</h1>
        <Link href="/dashboard/vouchers/create" className="btn btn-primary">
          + Add Voucher
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center">
          <div className="spinner-border text-primary" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      ) : (
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">Code</th>
              <th className="p-2 border">Discount Amount</th>
              <th className="p-2 border">Discount %</th>
              <th className="p-2 border">Quantity</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Products</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vouchers.map(v => (
              <tr key={v.id} className="hover:bg-gray-50">
                <td className="p-2 border">{v.code}</td>
                <td className="p-2 border">{v.discount_amount}</td>
                <td className="p-2 border">{v.discount_percent}</td>
                <td className="p-2 border">{v.quantity}</td>
                <td className="p-2 border">{v.status ? "Active" : "Inactive"}</td>
                <td className="p-2 border">
                  {v.products?.map(item => (
                    <div key={item.id}>{productsMap[item.id] || "Unknown"}</div>
                  ))}
                </td>
                <td className="p-2 border space-x-2">
                  <Link href={`/dashboard/vouchers/${v.id}/edit`} className="btn btn-sm btn-warning">Edit</Link>
                  <button
                    onClick={() => handleDelete(v.id)}
                    className="btn btn-sm btn-error"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal xác nhận xóa */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-1/3">
            <h2 className="text-xl mb-4">Are you sure you want to delete this voucher?</h2>
            <div className="flex justify-end space-x-4">
              <button onClick={cancelDelete} className="btn btn-secondary">Cancel</button>
              <button onClick={confirmDelete} className="btn btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
