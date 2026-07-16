'use client';
import { useEffect, useState } from 'react';
import styles from '../../../styles/(main)/PromotionsPage.module.css';

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState([]);

  useEffect(() => {
    async function fetchPromotions() {
      try {
        const res = await fetch('/api/promotions');
        const data = await res.json();
        setPromotions(data);
      } catch (err) {
        console.error(err);
      }
    }
    fetchPromotions();
  }, []);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Promotions</h1>
      <div className={styles.promotionList}>
        {promotions.map(p => (
          <div key={p.id} className={styles.promotionCard}>
            {p.discount_percent && (
              <div className={styles.badge}>{p.discount_percent}% OFF</div>
            )}
            {p.discount_amount && (
              <div className={styles.badge}>-${p.discount_amount}</div>
            )}
            <h2 className={styles.promotionName}>{p.name}</h2>
            <p className={styles.promotionDescription}>{p.description}</p>
            <p className={styles.promotionDiscount}>
              {p.discount_amount ? `$${p.discount_amount}` : `${p.discount_percent}%`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
