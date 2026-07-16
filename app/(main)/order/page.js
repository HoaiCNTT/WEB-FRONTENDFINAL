"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import orderApi from "@/lib/api/orderApi";
import productImageApi from "@/lib/api/productImageApi";
import styles from "../../../styles/(main)/order.module.css";

const BASE_URL = "http://localhost:8000"; // đổi nếu cần

export default function OrderPage() {
  const [orders, setOrders] = useState([]);
  const [imagesMap, setImagesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchAll = async () => {
      const raw = localStorage.getItem("user");
      if (!raw) {
        setLoading(false);
        return;
      }

      const user = JSON.parse(raw);

      try {
        // 1️⃣ LOAD ORDERS
        const res = await orderApi.getAll();
        const allOrders = res.data?.data || res.data || [];

        const myOrders = allOrders.filter(
          (o) => o.user_id === user.id
        );

        setOrders(myOrders);

        // 2️⃣ LẤY DANH SÁCH PRODUCT ID
        const productIds = [
          ...new Set(
            myOrders.flatMap(o =>
              o.items?.map(i => i.product_id)
            )
          ),
        ];

        if (productIds.length === 0) return;

        // 3️⃣ LOAD IMAGES
        const imgRes = await productImageApi.getAll(
          `?product_ids=${productIds.join(",")}`
        );

        const images = imgRes.data?.data || imgRes.data || [];

        // 4️⃣ MAP images theo product_id
        const map = {};

        images.forEach(img => {
          if (!map[img.product_id]) {
            map[img.product_id] = [];
          }
          map[img.product_id].push(img);
        });

        setImagesMap(map);

      } catch (err) {
        console.error("Lỗi load order:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  if (loading) return <p>Đang tải đơn hàng...</p>;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Đơn hàng của bạn</h1>

      <div className={styles.grid}>
        {orders.map(order => (
          <div
            key={order.id}
            className={styles.orderCard}
            onClick={() => router.push(`/order/${order.id}`)}
          >
            {/* HEADER */}
            <div className={styles.orderHeader}>
              <span>Mã đơn: #{order.id}</span>
              <span>{order.status}</span>
            </div>

            {/* ITEMS */}
            <div className={styles.orderItems}>
              {order.items?.map(item => {
                const product = item.product || {};

                // 🔥 LẤY IMAGE TỪ imagesMap
                const imgs = imagesMap[item.product_id] || [];

                const image =
                  imgs.find(i => i.is_main == 1)?.image ||
                  imgs[0]?.image ||
                  "/images/no-image.png";

                const imageUrl =
                  image.startsWith("http")
                    ? image
                    : BASE_URL + "/" + image;

                return (
                  <div key={item.id} className={styles.itemCard}>
                    <img src={imageUrl} alt={product.name} />

                    <h4>
                      {product.name} x{item.quantity}
                    </h4>

                    <p>
                      {Number(item.price || 0).toLocaleString()} đ
                    </p>
                  </div>
                );
              })}
            </div>

            <div className={styles.total}>
              Tổng: {Number(order.total).toLocaleString()} đ
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}