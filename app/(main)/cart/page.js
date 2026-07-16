"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axiosClient";
import { isLoggedIn } from "@/lib/auth";
import styles from "../../../styles/(main)/cart.module.css";

export default function CartPage() {
  const router = useRouter();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ item được chọn để order
  const [selectedIds, setSelectedIds] = useState([]);

  // =========================
  // LOAD CART (GIỮ NGUYÊN)
  // =========================
  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (!raw) {
      setLoading(false);
      return;
    }

    const localUser = JSON.parse(raw);

    const fetchCart = async () => {
      try {
        const res = await api.get("/carts", {
          params: { user_id: localUser.id },
        });

        const carts = res.data.data || [];
        const myCart = carts.find(
          (c) => c.user_id === localUser.id && c.status === "pending"
        );

        if (!myCart) {
          setCart(null);
          return;
        }

        const cartRes = await api.get("/cart-items", {
          params: {
            cart_id: myCart.id,
            user_id: localUser.id,
          },
        });

        const cartData = cartRes.data.data;

        setCart(cartData);

        // ✅ mặc định chọn tất cả item CÒN HÀNG
        setSelectedIds(
          cartData.items
            .filter((i) => !i.is_out_stock)
            .map((i) => i.id)
        );
      } catch (err) {
        console.error("Fetch cart failed", err);
        setCart(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  // =========================
  // TOGGLE SELECT ITEM
  // =========================
  const toggleItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  // =========================
  // REMOVE ITEM
  // =========================
  const removeItem = async (itemId) => {
    if (!confirm("Xóa sản phẩm này khỏi giỏ hàng?")) return;

    try {
      await api.delete(`/cart-items/${itemId}`);

      setCart((prev) => {
        if (!prev) return prev;

        const items = prev.items.filter((i) => i.id !== itemId);

        return {
          ...prev,
          items,
          summary: {
            ...prev.summary,
            total_price: items.reduce(
              (sum, i) => sum + (i.total_price ?? 0),
              0
            ),
          },
        };
      });

      setSelectedIds((prev) => prev.filter((id) => id !== itemId));
    } catch (err) {
      console.error("Remove item failed", err);
    }
  };

  // =========================
  // ITEMS ĐƯỢC CHỌN
  // =========================
  const selectedItems = useMemo(() => {
    if (!cart) return [];
    return cart.items.filter((i) => selectedIds.includes(i.id));
  }, [cart, selectedIds]);

  // =========================
  // TOTAL CHỈ THEO ITEM ĐƯỢC CHỌN
  // =========================
  const totalPrice = selectedItems.reduce(
    (sum, i) => sum + (i.total_price ?? 0),
    0
  );

  const hasOutStockSelected = selectedItems.some((i) => i.is_out_stock);

  // =========================
  // RENDER
  // =========================
  if (loading)
    return <p className={styles.empty}>Đang tải...</p>;

  if (!isLoggedIn())
    return <p className={styles.empty}>Vui lòng đăng nhập</p>;

  if (!cart || cart.items.length === 0)
    return <p className={styles.empty}>Giỏ hàng trống</p>;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>🛒 Giỏ hàng của bạn</h1>

      <table className={styles.table}>
        <thead>
          <tr>
            <th></th>
            <th>Sản phẩm</th>
            <th>Tùy chọn</th> {/* 🔥 THÊM CỘT TIÊU ĐỀ OPTION */}
            <th>Giá</th>
            <th>Tình trạng</th>
            <th>Tạm tính</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {cart.items.map((item) => {
            // 🌟 TỰ ĐỘNG BÓC TÁCH DỮ LIỆU ĐỂ TRÁNH MẤT OPTION
            const sizeId = item.size_id || item.options?.size_id || item.options?.options?.size_id;
            const toppingIds = item.topping_ids || item.options?.topping_ids || item.options?.options?.topping_ids || [];
            const attrIds = item.attribute_ids || item.options?.attribute_ids || item.options?.options?.attribute_ids || [];

            // Ánh xạ ID tìm ra Tên chuỗi từ Object Product gốc
            const displaySize = item.size?.name || item.product?.sizes?.find(s => s.id === sizeId)?.name;
            const displayToppings = item.toppings?.map(t => t.name) || item.product?.toppings?.filter(t => toppingIds.includes(t.id)).map(t => t.name) || [];
            const displayAttributes = item.attributes?.map(a => a.name) || item.product?.attributes?.filter(a => attrIds.includes(a.id)).map(a => a.name) || [];

            // Kiểm tra xem sản phẩm này thực tế có chọn option nào không
            const hasOptions = displaySize || displayToppings.length > 0 || displayAttributes.length > 0;

            return (
              <tr
                key={item.id}
                className={item.is_out_stock ? styles.disabled : ""}
              >
                {/* CHECKBOX */}
                <td>
                  <input
                    type="checkbox"
                    disabled={item.is_out_stock}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleItem(item.id)}
                  />
                </td>

                {/* SẢN PHẨM (GIỚI HẠN CỨNG 20 KÝ TỰ) */}
                <td className={styles.product}>
                  <img
                    src={item.product?.image ?? "/no-image.png"}
                    alt={item.product?.name}
                    style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "6px", flexShrink: 0 }}
                  />
                  <div style={{ display: "flex", flexDirection: "column", textAlign: "left", marginLeft: "10px", minWidth: 0 }}>
                    <span style={{ fontWeight: "600", fontSize: "14px", color: "#1e293b", wordBreak: "break-word" }}>
                      {item.product?.name && item.product.name.length > 20
                        ? `${item.product.name.slice(0, 20)}...`
                        : item.product?.name || "Sản phẩm không tên"}
                    </span>
                  </div>
                </td>

                {/* 🔥 CỘT CHỨA CÁC OPTION ĐÃ CHỌN */}
                <td>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-start" }}>
                    {hasOptions ? (
                      <>
                        {displaySize && (
                          <span style={{ fontSize: "11px", background: "#fff7ed", color: "#c2410c", padding: "2px 6px", borderRadius: "4px", border: "1px solid #ffedd5", fontWeight: "500", whiteSpace: "nowrap" }}>
                            Size: {displaySize}
                          </span>
                        )}
                        {displayAttributes.map((attr, idx) => (
                          <span key={idx} style={{ fontSize: "11px", background: "#f0f9ff", color: "#0369a1", padding: "2px 6px", borderRadius: "4px", border: "1px solid #e0f2fe", fontWeight: "500" }}>
                            {attr}
                          </span>
                        ))}
                        {displayToppings.map((top, idx) => (
                          <span key={idx} style={{ fontSize: "11px", background: "#f0fdf4", color: "#15803d", padding: "2px 6px", borderRadius: "4px", border: "1px solid #dcfce7", fontWeight: "500" }}>
                            +{top}
                          </span>
                        ))}
                      </>
                    ) : (
                      <span style={{ fontSize: "12px", color: "#94a3b8", fontStyle: "italic" }}>Không có</span>
                    )}
                  </div>
                </td>

                {/* GIÁ CẢ */}
                <td>
                  {(
                    item.quantity > 0
                      ? item.total_price / item.quantity
                      : item.total_price
                  ).toLocaleString()}
                  ₫
                </td>

                {/* TÌNH TRẠNG */}
                <td>
                  {item.is_out_stock ? (
                    <span className={styles.outStock}>Hết hàng</span>
                  ) : (
                    <span className={styles.inStock}>Còn hàng</span>
                  )}
                </td>

                {/* TẠM TÍNH */}
                <td style={{ fontWeight: "600", color: "#e11d48" }}>
                  {item.total_price.toLocaleString()}₫
                </td>

                {/* HÀNH ĐỘNG XÓA */}
                <td>
                  <button
                    className={styles.remove}
                    onClick={() => removeItem(item.id)}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className={styles.footer}>
        <div className={styles.total}>
          Tổng cộng:
          <strong>{totalPrice.toLocaleString()}₫</strong>
        </div>

        <button
          className={styles.checkout}
          disabled={
            selectedItems.length === 0 || hasOutStockSelected
          }
          onClick={() => {
            // ✅ lưu item được chọn cho checkout
            localStorage.setItem(
              "checkout_items",
              JSON.stringify(selectedIds)
            );
            router.push("/checkout");
          }}
        >
          Thanh toán
        </button>

        {hasOutStockSelected && (
          <p className={styles.warning}>
            Không thể thanh toán sản phẩm hết hàng
          </p>
        )}
      </div>
    </div>
  );
}