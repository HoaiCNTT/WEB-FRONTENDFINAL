'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import categoryApi from '../../../../lib/api/categoryApi';
import productApi from '../../../../lib/api/productApi';
import ProductCard from '@/components/ProductCard';
import styles from '../../../../styles/(main)/category-detail.module.css';

export default function CategoryDetailPage() {
  const { id } = useParams();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1️⃣ Load category
        const catRes = await categoryApi.get(id);
        const catData = catRes.data?.data || catRes.data;
        setCategory(catData);

        // 2️⃣ Load all products rồi filter theo category_id
        const prodRes = await productApi.getAll();
        const allProducts = prodRes.data?.data || prodRes.data || [];

        const filtered = allProducts.filter(
          (p) => Number(p.category_id) === Number(id)
        );

        setProducts(filtered);
      } catch (err) {
        console.error('Lỗi load category/products', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  if (loading) {
    return <p className={styles.loading}>Đang tải menu...</p>;
  }

  if (!category) {
    return <p className={styles.error}>Không tìm thấy danh mục</p>;
  }

  return (
    <div className={styles.wrapper}>
      {/* ===== CATEGORY HEADER ===== */}
      <div className={styles.header}>
        {category.image && (
          <img
            src={category.image}
            alt={category.name}
            className={styles.categoryImage}
          />
        )}

        <div className={styles.info}>
          <h1 className={styles.title}>{category.name}</h1>

          {category.description && (
            <p className={styles.description}>
              {category.description}
            </p>
          )}
        </div>
      </div>

      {/* ===== PRODUCT LIST ===== */}
      <section className={styles.productsSection}>
        <h2 className={styles.sectionTitle}>🍟 Món trong menu</h2>

        {products.length > 0 ? (
          <div className={styles.productGrid}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>
            Danh mục này hiện chưa có sản phẩm
          </p>
        )}
      </section>
    </div>
  );
}
