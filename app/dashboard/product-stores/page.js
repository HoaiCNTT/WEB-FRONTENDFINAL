"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import productStoreApi from "@/lib/api/productStoreApi";
import styles from "../../../styles/dashboard/product-stores.module.css";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 10;

export default function ProductStoresPage() {
  // DATA
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // FILTER
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [branchId, setBranchId] = useState("");
  const [sort, setSort] = useState("newest");

  // PAGINATION
  const [page, setPage] = useState(1);

  /* ================= FETCH ================= */

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await productStoreApi.getAll();
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];

      setItems(list);
    } catch (e) {
      console.error(e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ================= FILTER ================= */

  const filteredItems = useMemo(() => {
    let result = [...items];

    // SEARCH (product name)
    if (search) {
      result = result.filter((i) =>
        i.product?.name?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // STATUS
    if (status === "active") {
      result = result.filter((i) => i.status === 1);
    }

    if (status === "inactive") {
      result = result.filter((i) => i.status === 0);
    }

    // BRANCH
    if (branchId) {
      result = result.filter((i) => String(i.branch_id) === branchId);
    }

    return result;
  }, [items, search, status, branchId]);

  /* ================= SORT ================= */

  const sortedItems = useMemo(() => {
    let result = [...filteredItems];

    switch (sort) {
      case "price_asc":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price_desc":
        result.sort((a, b) => b.price - a.price);
        break;

      default:
        result.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
    }

    return result;
  }, [filteredItems, sort]);

  /* ================= PAGINATION ================= */

  const totalPages = Math.ceil(sortedItems.length / PAGE_SIZE);

  const paginatedItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedItems.slice(start, start + PAGE_SIZE);
  }, [sortedItems, page]);

  useEffect(() => {
    setPage(1);
  }, [search, status, branchId, sort]);

  /* ================= ACTION ================= */

  const handleDelete = async (id) => {
    if (!confirm("Xóa kho sản phẩm này?")) return;
    await productStoreApi.delete(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  if (loading) return <div className={styles.loading}>Đang tải...</div>;

  /* ================= RENDER ================= */

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Kho sản phẩm</h1>
        <Link href="/dashboard/product-stores/create" className={styles.addBtn}>
          + Thêm kho
        </Link>
      </div>

      {/* FILTER BAR */}
      <div className={styles.filters}>
        <input
          placeholder="🔍 Tìm sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Mới nhất</option>
          <option value="price_asc">Giá ↑</option>
          <option value="price_desc">Giá ↓</option>
        </select>
      </div>

      {/* TABLE */}
      <div className={styles.table}>
        <div className={styles.head}>
          <span>Sản phẩm</span>
          <span>Chi nhánh</span>
          <span>Giá</span>
          <span>Tồn kho</span>
          <span>Trạng thái</span>
          <span></span>
        </div>

        {paginatedItems.map((i) => (
          <div key={i.id} className={styles.row}>
            <span>{i.product?.name ?? "—"}</span>
            <span>{i.branch?.name ?? "—"}</span>

            <span>{Number(i.price).toLocaleString()} đ</span>
            <span>{i.stock}</span>

            <span className={i.status ? styles.active : styles.inactive}>
              {i.status ? "Active" : "Inactive"}
            </span>

            <span className={styles.actions}>
              <Link
                href={`/dashboard/product-stores/${i.id}/edit`}
                className={styles.edit}
              >
                Sửa
              </Link>
              <button
                className={styles.delete}
                onClick={() => handleDelete(i.id)}
              >
                Xóa
              </button>
            </span>
          </div>
        ))}

        {!paginatedItems.length && (
          <div className={styles.empty}>Chưa có kho sản phẩm</div>
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <Pagination
          page={page}
          setPage={setPage}
          totalPages={totalPages}
        />
      )}
    </div>
  );
}
