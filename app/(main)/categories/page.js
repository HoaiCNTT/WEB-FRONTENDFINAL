'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import categoryApi from '../../../lib/api/categoryApi';
import styles from '../../../styles/(main)/categories.module.css';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoryApi.getAll();
        const data = res.data?.data || res.data || [];

        // chỉ lấy category active
        setCategories(data.filter(c => c.status === 1));
      } catch (err) {
        console.error('Lỗi load categories', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return <p className={styles.loading}>Đang tải menu...</p>;
  }

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.pageTitle}>🍔 Menu FastFood</h1>

      <div className={styles.grid}>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.id}`}
            className={styles.card}
          >
            <div className={styles.imageWrap}>
              <img
                src={cat.image || '/images/category-placeholder.png'}
                alt={cat.name}
              />
            </div>

            <div className={styles.content}>
              <h2 className={styles.name}>{cat.name}</h2>

              {cat.description && (
                <p className={styles.description}>
                  {cat.description}
                </p>
              )}

              <span className={styles.viewMore}>
                Xem menu →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
