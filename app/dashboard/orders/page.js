"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import orderApi from "@/lib/api/orderApi";
import styles from "@/styles/dashboard/orders.module.css";

const STATUS = {
  pending: {
    label: "Pending",
    color: "bg-yellow-100 text-yellow-700",
  },
  paid: {
    label: "Paid",
    color: "bg-blue-100 text-blue-700",
  },
  completed: {
    label: "Completed",
    color: "bg-green-100 text-green-700",
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-red-100 text-red-700",
  },
};

export default function OrdersPage() {
  // DATA
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // FILTER
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState("newest");

  /* ================= FETCH ================= */

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await orderApi.getAll();

      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];

      setOrders(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  /* ================= FILTER + SORT ================= */

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    // 🔍 SEARCH (id hoặc user_id)
    if (search) {
      result = result.filter(
        (o) =>
          String(o.id).includes(search) ||
          String(o.user_id).includes(search)
      );
    }

    // 🧩 STATUS
    if (statusFilter) {
      result = result.filter((o) => o.status === statusFilter);
    }

    // 🔃 SORT
    if (sort === "oldest") {
      result.sort(
        (a, b) => new Date(a.created_at) - new Date(b.created_at)
      );
    } else {
      result.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );
    }

    return result;
  }, [orders, search, statusFilter, sort]);

  /* ================= UTILS ================= */

  const formatCurrency = (value) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(Number(value) || 0);

  if (loading) return <p className="p-4">Loading orders...</p>;

  if (error) {
    return (
      <div className="p-4">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={fetchOrders}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Retry
        </button>
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <div className={styles.ordersPage}>
      <h1 className={styles.title}>Danh sách Đơn hàng</h1>

      {/* ===== FILTER BAR ===== */}
      <div className={styles.filters}>
        <input
          placeholder="🔍 Search by Order ID / User ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.searchInput}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={styles.select}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Đang xử lý</option>
          <option value="paid">Đã thanh toán</option>
          <option value="completed">Hoàn thành</option>
          <option value="cancelled">Đã hủy</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className={styles.select}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>

      {/* ===== TABLE ===== */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>ID Người dùng</th>
              <th>Giỏ hàng</th>
              <th>Tổng số tiền</th>
              <th>Trạng thái</th>
              <th>Ngày tạo</th>
              <th>Hành động</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="7" className={styles.emptyRow}>
                  Không tìm thấy đơn hàng.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const status =
                  STATUS[order.status] || {
                    label: order.status,
                    color: "bg-gray-100 text-gray-600",
                  };

                return (
                  <tr key={order.id}>
                    <td className={styles.orderId}>#{order.id}</td>
                    <td>
                      <div className={styles.userCell}>
                        <img
                          src={order.user?.avatar || "/avatar-placeholder.png"}
                          alt={order.user?.name}
                          className={styles.userAvatar}
                        />
                        <div>
                          <div className={styles.userName}>
                            {order.user?.name || "Unknown User"}
                          </div>
                          <div className={styles.userId}>
                            ID: {order.user_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: "#aaa" }}>
                      {order.cart_id || "N/A"}
                    </td>
                    <td className={styles.totalAmount}>
                      {formatCurrency(order.total)}
                    </td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td style={{ color: "#757575" }}>
                      {new Date(order.created_at).toLocaleString("vi-VN", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td>
                      <div className={styles.actionLinks}>
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className={styles.viewLink}
                        >
                          View
                        </Link>
                        <Link
                          href={`/dashboard/orders/${order.id}/edit`}
                          className={styles.editLink}
                        >
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
