"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/axiosClient";
import { isLoggedIn } from "@/lib/auth";
import styles from "@/styles/checkout.module.css";

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const productId = searchParams.get("product_id");
  const quantity = Number(searchParams.get("qty") || 1);

  // ===============================
  // STATE
  // ===============================
  const [cart, setCart] = useState(null);
  const [cartData, setCartData] = useState(null);

  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // ===============================
  // LOAD CART
  // ===============================
  useEffect(() => {
    if (!isLoggedIn()) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) return;

    const initCheckout = async () => {
      try {
        // 1️⃣ GET CART PENDING
        const res = await api.get("/carts", {
          params: { user_id: user.id },
        });

        let currentCart = res.data.data?.find(
          (c) => c.status === "pending"
        );

        // 2️⃣ CREATE CART IF NOT EXISTS
        if (!currentCart) {
          const createRes = await api.post("/carts", {
            branch_id: user.branch_id,
            user_id: user.id,
          });
          currentCart = createRes.data.data;
        }

        setCart(currentCart);

        // 3️⃣ BUY NOW
        if (productId) {
          await api.post("/cart-items", {
            cart_id: currentCart.id,
            product_id: productId,
            quantity,
          });
        }

        // 4️⃣ LOAD FULL CART
        const cartRes = await api.get("/cart-items", {
          params: {
            cart_id: currentCart.id,
            user_id: user.id,
          },
        });

        setCartData(cartRes.data.data);
      } catch (err) {
        console.error(err);
        setError("Không thể tải trang thanh toán");
      } finally {
        setLoading(false);
      }
    };

    initCheckout();
  }, [productId, quantity, router]);

  // ===============================
  // CREATE ORDER + REDIRECT
  // ===============================
  const handleCheckout = async () => {
    if (!cart) {
      alert("Cart chưa sẵn sàng");
      return;
    }

    if (!shippingAddress.trim()) {
      alert("Vui lòng nhập địa chỉ giao hàng");
      return;
    }

    try {
      setSubmitting(true);

      const res = await api.post("/orders", {
        cart_id: cart.id,
        user_id: cart.user_id,
        shipping_address: shippingAddress,
        payment_method: paymentMethod, // cod | momo | bank
      });

        const order = res.data.data; // 🔥 ORDER VỪA TẠO

      // 🔥 PHÂN NHÁNH THANH TOÁN
      if (paymentMethod === "momo") {
        router.push(`/payment/momo?order_id=${order.id}`);
        return;
      }

      if (paymentMethod === "vnpay" || paymentMethod === "credit_card") {
        router.push(`/payment/bank?order_id=${order.id}`);
        return;
      }


      // ✅ COD → VỀ PROFILE
      router.push("/user/profile");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Không thể tạo đơn hàng");
    } finally {
      setSubmitting(false);
    }
  };

  // ===============================
  // UI STATES
  // ===============================
  if (loading) return <p className={styles.loading}>Đang tải...</p>;
  if (error) return <p className={styles.error}>{error}</p>;
  if (!cartData || cartData.items.length === 0)
    return <p className={styles.empty}>Không có sản phẩm để thanh toán</p>;

  const { items, summary } = cartData;
  const hasOutStock = items.some((i) => i.is_out_stock);

  // ===============================
  // RENDER
  // ===============================
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>💳 Thanh toán</h1>

      {/* ITEMS */}
      <div className={styles.items}>
        {items.map((item) => (
          <div
            key={item.id}
            className={`${styles.item} ${
              item.is_out_stock ? styles.disabled : ""
            }`}
          >
            <img src={item.product.image} alt={item.product.name} />
            <div className={styles.info}>
              <h3>{item.product.name}</h3>
              <p>Số lượng: {item.quantity}</p>
            </div>
            <div className={styles.price}>
              {item.total_price.toLocaleString()}₫
            </div>
          </div>
        ))}
      </div>

      {/* SHIPPING ADDRESS */}
      <div className={styles.block}>
        <h3>📍 Địa chỉ giao hàng</h3>
        <textarea
          value={shippingAddress}
          onChange={(e) => setShippingAddress(e.target.value)}
          placeholder="Nhập địa chỉ giao hàng"
        />
      </div>

      {/* PAYMENT METHOD */}
      <div className={styles.block}>
        <h3>💳 Phương thức thanh toán</h3>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option value="cod">Thanh toán khi nhận hàng (COD)</option>
          <option value="vnpay">Chuyển khoản ngân hàng (VNPay)</option>
  <option value="credit_card">Thẻ tín dụng</option>
          <option value="momo">Ví MoMo</option>
        </select>
      </div>

      {/* SUMMARY */}
      <div className={styles.summary}>
        <strong>
          Tổng tiền: {summary.total_price.toLocaleString()}₫
        </strong>

        <button
          disabled={!cart || hasOutStock || submitting}
          className={styles.payBtn}
          onClick={handleCheckout}
        >
          {submitting ? "Đang xử lý..." : "Thanh toán"}
        </button>
      </div>
    </div>
  );
}
