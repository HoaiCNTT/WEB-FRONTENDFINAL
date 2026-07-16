"use client";
import styles from "../styles/dashboard/ProductInfoBox.module.css";

export default function ProductInfoBox({ product }) {
  if (!product) return <span className={styles.empty}>Loading...</span>;

  return (
    <div className={styles.box}>
      <h4>{product.name}</h4>
      <p>Price: {product.price} đ</p>
    </div>
  );
}
