"use client";

import styles from "../styles/dashboard/ProductSaleCard.module.css";
import ImagesBox from "./ImagesBox";
import ProductInfoBox from "./ProductInfoBox";

export default function ProductSaleCard({ sale }) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <strong>Sale #{sale.id}</strong>
        <span>{sale.sale_percent}%</span>
      </div>

      <div className={styles.grid}>
        <ProductInfoBox product={sale.product} />
        <ImagesBox images={sale.images} />
      </div>
    </div>
  );
}
