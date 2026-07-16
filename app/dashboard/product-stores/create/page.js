"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import productApi from "@/lib/api/productApi";
import branchApi from "@/lib/api/branchApi";
import productStoreApi from "@/lib/api/productStoreApi";

import "../../../../styles/dashboard/product-store-create.css";

export default function CreateProductStorePage() {
  const router = useRouter();

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);

  const [form, setForm] = useState({
    product_id: "",
    branch_id: "",
    price: "",
    stock: "",
    status: "1",
  });

  /* ================= FETCH DATA ================= */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const pRes = await productApi.getAll();
        console.log("PRODUCT API:", pRes);

        const bRes = await branchApi.getAll();
        console.log("BRANCH API:", bRes);

        setProducts(pRes?.data?.data || []);
        setBranches(bRes?.data?.data || []);
      } catch (err) {
        console.error(err);
        setError("Không tải được danh sách sản phẩm hoặc chi nhánh");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  /* ================= CHANGE ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await productStoreApi.create({
        product_id: Number(form.product_id),
        branch_id: Number(form.branch_id),
        price: Number(form.price),
        stock: Number(form.stock),
        status: Number(form.status),
      });

      router.push("/dashboard/product-stores");
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        setError("Sản phẩm đã tồn tại trong chi nhánh này");
      } else {
        setError("Có lỗi xảy ra khi lưu dữ liệu");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="ps-loading">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="ps-create">
      <form className="ps-card" onSubmit={handleSubmit}>
        <div className="ps-header">
          <h1>Thêm kho sản phẩm</h1>
          <div className="ps-actions">
          <button type="button" className="btn ghost" onClick={() => router.push("/dashboard/product-stores/creates")}>
            + Thêm hàng loạt
          </button>
          </div>
          <button className="btn primary" disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu"}
          </button>
        </div>

        {error && <div className="ps-error">{error}</div>}

        <div className="ps-body">
          {/* PRODUCT */}
          <div className="ps-field">
            <label>Sản phẩm</label>
            <select
              name="product_id"
              required
              value={form.product_id}
              onChange={handleChange}
            >
              <option value="">-- Chọn sản phẩm --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* BRANCH */}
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

          {/* PRICE */}
          <div className="ps-field">
            <label>Giá bán</label>
            <input
              type="number"
              name="price"
              min={0}
              required
              value={form.price}
              onChange={handleChange}
            />
          </div>

          {/* STOCK */}
          <div className="ps-field">
            <label>Tồn kho</label>
            <input
              type="number"
              name="stock"
              min={0}
              required
              value={form.stock}
              onChange={handleChange}
            />
          </div>

          {/* STATUS */}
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
      </form>
    </div>
  );
}
