'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ProductCard({ product, viewMode = 'grid' }) {
  const images = product?.images || [];
  const sortedImages = [...images].sort((a, b) => b.is_main - a.is_main);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [images.length]);

  useEffect(() => {
    if (sortedImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev === sortedImages.length - 1 ? 0 : prev + 1));
    }, 1800);
    return () => clearInterval(interval);
  }, [sortedImages.length]);

  const mainImage = sortedImages[currentIndex]?.url;
  const sale = product?.product_sale;
  const hasSale = sale && sale.sale_price;

  const formattedPrice = (price) => {
    return Number(price)?.toLocaleString('vi-VN') + 'đ';
  };

  // Button được thiết kế nhỏ gọn, tinh tế hơn
  const btnStyle = {
    padding: '6px 12px',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '12px',
    color: '#ffffff',
    backgroundColor: '#10b981',
    textDecoration: 'none',
    textAlign: 'center',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  };

  // ================= DISPLAY MODE 1: GRID MODE (DẠNG DỌC SIÊU THON GỌN) =================
  if (viewMode === 'grid') {
    return (
      <div 
        className="product-card-grid"
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '8px', // Thu nhỏ padding để tăng diện tích hiển thị
          border: '1px solid #f1f5f9',
          transition: 'all 0.25s ease',
          display: 'flex',
          flexDirection: 'column',
          height: '320px', // Ép chiều cao cực kỳ gọn gàng
          width: '100%',
          maxWidth: '240px', // Bóp chiều ngang nhỏ lại giúp card trông cao ráo, bớt béo
          margin: '0 auto',
          boxSizing: 'border-box',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
          position: 'relative'
        }}
      >
        <style>{`
          .product-card-grid:hover {
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05) !important;
            transform: translateY(-2px);
          }
          .product-card-grid:hover img {
            transform: scale(1.03);
          }
          .product-card-grid:hover h3 {
            color: #e11d48 !important;
          }
          .product-card-grid-btn:hover {
            background-color: #f43f5e !important;
          }
          @keyframes custom-pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: .6; }
          }
        `}</style>

        {/* KHUNG ẢNH (Tỷ lệ thu nhỏ gọn gàng theo chiều ngang mới) */}
        <div style={{ width: '100%', height: '135px', position: 'relative', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#f8fafc', flexShrink: 0, border: '1px solid #f1f5f9' }}>
          {hasSale && (
            <span style={{ position: 'absolute', top: '4px', left: '4px', backgroundColor: '#e11d48', color: '#ffffff', fontSize: '10px', fontWeight: '800', padding: '1px 5px', borderRadius: '4px', zIndex: 10, animation: 'custom-pulse 2s infinite' }}>
              -{sale.sale_percent}%
            </span>
          )}
          {mainImage ? (
            <img src={mainImage} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }} loading="eager" />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '12px' }}>🍔 No Image</div>
          )}
        </div>

        {/* THÔNG TIN CHỮ (Tối ưu hóa khoảng cách dòng cực sát) */}
        <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', marginTop: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 2px 0', fontWeight: '700', color: '#1e293b', fontSize: '14px', transition: 'color 0.2s ease', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }} title={product.name}>
            {product.name}
          </h3>
          <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {product.description || 'Hương vị ngon giao ngay...'}
          </p>
        </div>

        {/* KHU VỰC GIÁ CẢ */}
        <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', flexWrap: 'wrap' }}>
          {hasSale ? (
            <>
              <span style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>{formattedPrice(product.price)}</span>
              <span style={{ fontSize: '14px', color: '#e11d48', fontWeight: '800' }}>{formattedPrice(sale.sale_price)}</span>
            </>
          ) : (
            <span style={{ fontSize: '14px', color: '#059669', fontWeight: '800' }}>{formattedPrice(product.price)}</span>
          )}
        </div>

        {/* BUTTON NHỎ NHẮN */}
        <Link href={`/products/${product.id}`} className="product-card-grid-btn" style={{ ...btnStyle, width: '100%', boxSizing: 'border-box' }}>
          Xem chi tiết món
        </Link>
      </div>
    );
  }

  // ================= DISPLAY MODE 2: LIST MODE (DẠNG NGANG GỌN GÀNG) =================
  return (
    <div 
      className="product-card-list"
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '12px',
        border: '1px solid #f1f5f9',
        transition: 'all 0.25s ease',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        width: '100%',
        boxSizing: 'border-box',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
      }}
    >
      <style>{`
        @media (min-width: 640px) {
          .product-card-list { flex-direction: row !important; align-items: center !important; }
          .product-card-list-img-box { width: 130px !important; height: 90px !important; }
          .product-card-list-action-box { flex-direction: column !important; align-items: flex-end !important; justify-content: center !important; border-top: 0 !important; padding-top: 0 !important; }
        }
        @media (min-width: 768px) {
          .product-card-list-info-layout { flex-direction: row !important; align-items: center !important; }
        }
        .product-card-list:hover {
          box-shadow: 0 8px 12px -3px rgba(0, 0, 0, 0.04) !important;
        }
        .product-card-list:hover img {
          transform: scale(1.03);
        }
        .product-card-list-btn:hover {
          background-color: #f43f5e !important;
        }
      `}</style>

      {/* KHUNG ẢNH BÊN TRÁI */}
      <div className="product-card-list-img-box" style={{ width: '100%', height: '120px', position: 'relative', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#f8fafc', flexShrink: 0, border: '1px solid #e2e8f0' }}>
        {hasSale && (
          <span style={{ position: 'absolute', top: '4px', left: '4px', backgroundColor: '#e11d48', color: '#ffffff', fontSize: '10px', fontWeight: '800', padding: '1px 5px', borderRadius: '4px', zIndex: 10 }}>
            -{sale.sale_percent}%
          </span>
        )}
        {mainImage ? (
          <img src={mainImage} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }} loading="eager" />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '12px' }}>🍔 No Image</div>
        )}
      </div>

      {/* KHU VỰC THÔNG TIN */}
      <div className="product-card-list-info-layout" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', gap: '8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <h3 style={{ margin: 0, fontWeight: '700', color: '#1e293b', fontSize: '15px' }}>
              {product.name}
            </h3>
            {product.status === 1 && (
              <span style={{ backgroundColor: '#ecfdf5', color: '#059669', fontSize: '8px', fontWeight: '700', padding: '0px 4px', borderRadius: '4px', border: '1px solid #a7f3d0' }}>
                Hot
              </span>
            )}
          </div>
          
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {product.description || 'Món ăn thơm ngon, chuẩn vị sạch sẽ.'}
          </p>
          
          {/* Option Tags mini */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '2px' }}>
            {product.sizes?.map(s => (
              <span key={s.id} style={{ backgroundColor: '#f1f5f9', color: '#475569', fontSize: '10px', padding: '1px 4px', borderRadius: '3px' }}>Size: {s.name}</span>
            ))}
            {product.toppings?.map(t => (
              <span key={t.id} style={{ backgroundColor: '#fff7ed', color: '#ea580c', fontSize: '10px', padding: '1px 4px', borderRadius: '3px' }}>+{t.name}</span>
            ))}
          </div>
        </div>

        {/* GIÁ & HÀNH ĐỘNG */}
        <div className="product-card-list-action-box" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderTop: '1px solid #f1f5f9', paddingTop: '8px', flexShrink: 0 }}>
          <div style={{ textAlign: 'left' }}>
            {hasSale ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>{formattedPrice(product.price)}</span>
                <span style={{ fontSize: '16px', color: '#e11d48', fontWeight: '800' }}>{formattedPrice(sale.sale_price)}</span>
              </div>
            ) : (
              <span style={{ fontSize: '16px', color: '#059669', fontWeight: '800' }}>{formattedPrice(product.price)}</span>
            )}
          </div>
          <Link href={`/products/${product.id}`} className="product-card-list-btn" style={{ ...btnStyle, padding: '6px 14px', whiteSpace: 'nowrap' }}>
            Xem chi tiết
          </Link>
        </div>
      </div>
    </div>
  );
}