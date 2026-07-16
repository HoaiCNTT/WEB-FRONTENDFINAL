'use client';

import Image from 'next/image';

export default function PromotionCard({ promotion }) {
  // Cắt tiêu đề để tránh làm vỡ layout (vẫn giữ logic rút gọn)
  const displayName = promotion.name.length > 35 
    ? `${promotion.name.substring(0, 32)}...` 
    : promotion.name;

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%', 
      borderRadius: '16px', 
      overflow: 'hidden', 
      border: '1px solid #f1f5f9', 
      backgroundColor: '#ffffff',
      transition: 'transform 0.2s',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
    }}>
      {/* Ảnh */}
      {promotion.image && (
        <div style={{ position: 'relative', width: '100%', height: '160px' }}>
          <Image src={promotion.image} alt={promotion.name} fill style={{ objectFit: 'cover' }} />
        </div>
      )}

      {/* Nội dung chính */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
        <h3 style={{ 
          fontSize: '16px', fontWeight: '800', color: '#1e293b', margin: 0,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '44px' 
        }}>
          {displayName}
        </h3>

        {/* Mô tả - Giới hạn 2 dòng để không làm dài card */}
        {promotion.description && (
          <p style={{ 
            fontSize: '13px', color: '#64748b', margin: 0, 
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' 
          }}>
            {promotion.description}
          </p>
        )}

        {/* Khuyến mãi - Đẩy xuống cuối nhờ marginTop: 'auto' */}
        <div style={{ display: 'flex', gap: '8px', fontWeight: '700', color: '#ea580c', marginTop: 'auto', paddingTop: '8px' }}>
          {promotion.discount_amount > 0 && (
            <span style={{ fontSize: '14px' }}>
              Giảm {promotion.discount_amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
            </span>
          )}
          {promotion.discount_percent > 0 && (
            <span style={{ fontSize: '14px' }}>Giảm {promotion.discount_percent}%</span>
          )}
        </div>

        {/* Thời gian - Font nhỏ hơn để không chiếm diện tích */}
        {promotion.start_date && promotion.end_date && (
          <p style={{ fontSize: '11px', color: '#94a3b8', margin: '8px 0 0 0' }}>
            {new Date(promotion.start_date).toLocaleDateString('vi-VN')} - {new Date(promotion.end_date).toLocaleDateString('vi-VN')}
          </p>
        )}
      </div>
    </div>
  );
}