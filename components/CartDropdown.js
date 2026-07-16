"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axiosClient";
import { isLoggedIn } from "@/lib/auth";
import styles from "@/styles/CartDropdown.module.css";

export default function CartDropdown() {
  const router = useRouter();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  // =========================
  // LOAD CART (GIỐNG PROFILE)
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
        // 1️⃣ LẤY TẤT CẢ CART
        const res = await api.get("/carts", {
          params: { user_id: localUser.id },
        });
        const carts = res.data.data || [];
        // 2️⃣ LỌC CART THEO USER_ID
        const myCart = carts.find(
          (c) =>
            c.user_id === localUser.id &&
            c.status === "pending"
        );

        if (!myCart) {
          setCart(null);
          return;
        }

        // 3️⃣ LẤY FULL CART ITEMS
        const cartRes = await api.get("/cart-items", {
          params: { cart_id: myCart.id, user_id: localUser.id, },
        });

        setCart(cartRes.data.data);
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
  // TOTAL
  // =========================
  const totalPrice = cart?.summary?.total_price ?? 0;

  // =========================
  // RENDER
  // =========================
  return (
    <div className={styles.dropdown}>
      <h3 className={styles.title}>🛒 Giỏ hàng</h3>

      {loading ? (
        <p className={styles.empty}>Đang tải...</p>
      ) : !isLoggedIn() ? (
        <p className={styles.empty}>
          Vui lòng đăng nhập để xem giỏ hàng
        </p>
      ) : !cart || cart.items.length === 0 ? (
        <p className={styles.empty}>Chưa có sản phẩm nào</p>
      ) : (
        <ul className={styles.items}>
          {cart.items.map((item) => (
            <li key={item.id} className={styles.item}>
              <img
                src={item.product.image}
                alt={item.product.name}
                className={styles.image}
              />

              <div className={styles.info}>
                <span className={styles.name}>
                  {item.product.name}
                </span>

                <span className={styles.detail}>
                  SL: {item.quantity}
                </span>

                {item.is_out_stock && (
                  <span className={styles.outStock}>
                    Hết hàng
                  </span>
                )}
              </div>

              <span className={styles.price}>
                {item.total_price.toLocaleString()}₫
              </span>
            </li>
          ))}
        </ul>
      )}

      {cart?.items?.length > 0 && (
        <>
          <div className={styles.total}>
            Tổng:{" "}
            <strong>
              {totalPrice.toLocaleString()}₫
            </strong>
          </div>

          <div className={styles.actions}>
            <button
              className={styles.viewCart}
              onClick={() => router.push("/cart")}
            >
              Xem giỏ hàng
            </button>

            <button
              className={styles.checkoutBtn}
              onClick={() => router.push("/checkout")}
            >
              Thanh toán
            </button>
          </div>
        </>
      )}
    </div>
  );
}
