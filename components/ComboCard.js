'use client';

import styles from '../styles/ComboCard.module.css';

export default function ComboCard({ combo }) {
  const imageUrl = combo?.image?.url;

  return (
    <div className={styles.card}>
      {/* IMAGE */}
      {imageUrl ? (
        <div className={styles.imageWrapper}>
          <img
            src={imageUrl}
            alt={combo.name}
            className={styles.image}
            loading="eager"
          />
        </div>
      ) : (
        <div className={styles.placeholder}>No Image</div>
      )}

      {/* CONTENT */}
      <div className={styles.content}>
        <h3 className={styles.title}>{combo.name}</h3>

        {combo.description && (
          <p className={styles.description}>{combo.description}</p>
        )}

        <p className={styles.price}>
          {combo.price?.toLocaleString('vi-VN', {
            style: 'currency',
            currency: 'VND',
          })}
        </p>
      </div>
    </div>
  );
}
