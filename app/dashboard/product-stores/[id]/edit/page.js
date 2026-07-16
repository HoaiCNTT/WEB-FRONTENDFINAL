"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

import productStoreApi from "@/lib/api/productStoreApi";

import "../../../../../styles/dashboard/product-store-edit.css";

export default function EditProductStorePage() {
  const router = useRouter();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [productName, setProductName] = useState("");
  const [branchName, setBranchName] = useState("");

  const [form, setForm] = useState({
    price: "",
    stock: 0,
    stock_change: "",
    status: "1",
  });

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await productStoreApi.get(id);
        const ps = res.data.data;

        setProductName(ps.product?.name || "");
        setBranchName(ps.branch?.name || "");

        setForm({
          price: ps.price,
          stock: ps.stock,
          stock_change: "",
          status: String(ps.status),
        });
      } catch (err) {
        console.error(err);
        setError("Không tải được dữ liệu kho sản phẩm");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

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
      await productStoreApi.update(id, {
        price: Number(form.price),
        stock_change: Number(form.stock_change || 0),
        status: Number(form.status),
      });

      router.push("/dashboard/product-stores");
    } catch (err) {
      console.error(err);
      setError("Cập nhật kho thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="ps-loading">Đang tải dữ liệu...</div>;
  }

  const newStock = form.stock + Number(form.stock_change || 0);

  return (
    <div className="ps-edit">
      <form className="ps-card" onSubmit={handleSubmit}>
        <div className="ps-header">
          <h1>Chỉnh sửa kho sản phẩm</h1>
          <button className="btn primary" disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>

        {error && <div className="ps-error">{error}</div>}

        <div className="ps-body">
          {/* PRODUCT */}
          <div className="ps-field">
            <label>Sản phẩm</label>
            <input value={productName} disabled />
          </div>

          {/* BRANCH */}
          <div className="ps-field">
            <label>Chi nhánh</label>
            <input value={branchName} disabled />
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

          {/* CURRENT STOCK */}
          <div className="ps-field readonly">
            <label>Tồn kho hiện tại</label>
            <input value={form.stock} disabled />
          </div>

          {/* STOCK CHANGE */}
          <div className="ps-field">
            <label>Nhập thêm / xuất bớt</label>
            <input
              type="number"
              name="stock_change"
              placeholder="+10 hoặc -5"
              value={form.stock_change}
              onChange={handleChange}
            />
            <small className="ps-hint">
              Tồn kho sau thay đổi: <b>{newStock}</b>
            </small>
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
