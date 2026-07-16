"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import productApi from "@/lib/api/productApi";
import branchApi from "@/lib/api/branchApi";
import productStoreApi from "@/lib/api/productStoreApi";

import "../../../../styles/dashboard/product-store-bulk-create.css";

export default function CreateProductStoreBulkPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);

  const [selectedProducts, setSelectedProducts] = useState([]);

  const [form, setForm] = useState({
    branch_id: "",
    price: "",
    stock: "",
    status: "1",
  });

  /* ================= FETCH ================= */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, bRes] = await Promise.all([
          productApi.getAll(),
          branchApi.getAll(),
        ]);

        setProducts(pRes?.data?.data || []);
        setBranches(bRes?.data?.data || []);
      } catch (err) {
        console.error(err);
        setError("Không tải được dữ liệu");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  /* ================= HANDLERS ================= */
  const toggleProduct = (product) => {
    setSelectedProducts((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProducts.length) {
      setError("Vui lòng chọn ít nhất 1 sản phẩm");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = selectedProducts.map((p) => ({
        product_id: p.id,
        branch_id: Number(form.branch_id),
        price: Number(form.price),
        stock: Number(form.stock),
        status: Number(form.status),
      }));

      await productStoreApi.bulkCreate(payload);

      router.push("/dashboard/product-stores");
    } catch (err) {
      console.error(err);
      setError("Có lỗi xảy ra khi thêm kho hàng loạt");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="ps-loading">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="ps-bulk">
      <form className="ps-card" onSubmit={handleSubmit}>
        <div className="ps-header">
          <h1>Thêm kho hàng loạt</h1>
          <button className="btn primary" disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu tất cả"}
          </button>
        </div>

        {error && <div className="ps-error">{error}</div>}

        {/* ====== CONFIG ====== */}
        <div className="ps-config">
          <div className="ps-field">
            <label>Chi nhánh</label>
            <select
              name="branch_id"
              required
              value={form.branch_id}
              onChange={handleChange}
            >
              <option value="">-- Chọn chi nhánh --</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="ps-field">
            <label>Giá bán</label>
            <input
              type="number"
              min={0}
              name="price"
              required
              value={form.price}
              onChange={handleChange}
            />
          </div>

          <div className="ps-field">
            <label>Tồn kho</label>
            <input
              type="number"
              min={0}
              name="stock"
              required
              value={form.stock}
              onChange={handleChange}
            />
          </div>

          <div className="ps-field">
            <label>Trạng thái</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="1">Đang bán</option>
              <option value="0">Ngừng bán</option>
            </select>
          </div>
        </div>

        {/* ====== SELECTED PRODUCTS ====== */}
        <div className="ps-selected">
          {selectedProducts.map((p) => (
            <span
              key={p.id}
              className="ps-chip"
              onClick={() => toggleProduct(p)}
            >
              × {p.name}
            </span>
          ))}
        </div>

        {/* ====== PRODUCT LIST ====== */}
        <div className="ps-product-list">
          {products.map((p) => {
            const active = selectedProducts.some((sp) => sp.id === p.id);
            return (
              <div
                key={p.id}
                className={`ps-product ${active ? "active" : ""}`}
                onClick={() => toggleProduct(p)}
              >
                {p.name}
              </div>
            );
          })}
        </div>
      </form>
    </div>
  );
}
