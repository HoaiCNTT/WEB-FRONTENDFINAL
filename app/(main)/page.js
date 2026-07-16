"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link'; 
import BannerSlider from '../../components/BannerSlider';
import ProductCard from '../../components/ProductCard';
import ComboCard from '../../components/ComboCard';
import PromotionCard from '../../components/PromotionCard';
import productApi from '@/lib/api/productApi';
import comboApi from '@/lib/api/comboApi';
import promotionApi from '@/lib/api/promotionApi';
import productStoreApi from '@/lib/api/productStoreApi';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [combos, setCombos] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [productStores, setProductStores] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [productsRes, combosRes, promotionsRes, storesRes] = await Promise.all([
          productApi.getAll({ limit: 50 }),
          comboApi.getAll({ limit: 8 }),
          promotionApi.getAll({ limit: 10 }),
          productStoreApi.getAll()
        ]);

        setProducts(productsRes?.data?.data || []);
        setCombos(combosRes?.data?.data || []);
        setPromotions(promotionsRes?.data?.data || []);
        setProductStores(storesRes?.data?.data || []);
      } catch (error) {
        console.error("Lỗi:", error);
      }
    }
    fetchData();
  }, []);

  const getNewProducts = () => {
    const stockMap = productStores.reduce((acc, item) => {
      acc[item.product_id] = (acc[item.product_id] || 0) + (item.stock || 0);
      return acc;
    }, {});
    return [...products].filter(p => (stockMap[p.id] || 0) > 0).slice(0, 5);
  };

  // Helper để tạo Grid đồng bộ
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '24px',
    width: '100%'
  };

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '64px' }}>
      <div style={{ width: '100%', marginBottom: '40px' }}>
        <BannerSlider />
      </div>

      {/* Container chính với max-width 1400px để cân đối trên màn hình lớn */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
        
        {/* DANH MỤC */}
        <section style={{ marginBottom: '64px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
            {/* ... Giữ nguyên phần render danh mục của bạn ... */}
          </div>
        </section>

        {/* CÁC SECTION MỚI: Dùng Grid thay vì scroll để dàn đều */}
        <section style={{ marginBottom: '64px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '24px' }}>Khuyến mãi nổi bật</h2>
          <div style={gridStyle}>
            {promotions.map(p => <PromotionCard key={p.id} promotion={p} />)}
          </div>
        </section>

        <section style={{ marginBottom: '64px', background: '#ea580c', borderRadius: '24px', padding: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '24px', color: '#fff' }}>Combo Siêu Tiết Kiệm</h2>
          <div style={gridStyle}>
            {combos.map(c => <div key={c.id} style={{ background: '#fff', borderRadius: '16px', padding: '10px' }}><ComboCard combo={c} /></div>)}
          </div>
        </section>

        <section>
          <h2 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '24px' }}>Món ăn mới chuẩn vị</h2>
          <div style={gridStyle}>
            {getNewProducts().map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      </div>
    </div>
  );
}