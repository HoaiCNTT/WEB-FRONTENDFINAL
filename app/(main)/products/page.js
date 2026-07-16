'use client';

import { useEffect, useMemo, useState } from 'react';
import productApi from '../../../lib/api/productApi';
import categoryApi from '../../../lib/api/categoryApi';
import ProductCard from '@/components/ProductCard';

const PAGE_SIZE = 6;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // ===== FILTER STATE =====
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Bộ lọc giá thực tế áp dụng vào logic lọc dữ liệu
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(500000);

  // State cục bộ giúp thanh slider chạy realtime mượt mà, không bị khựng khi gõ/kéo
  const [localMin, setLocalMin] = useState(0);
  const [localMax, setLocalMax] = useState(500000);
  
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedTopping, setSelectedTopping] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); 
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); 
  const [page, setPage] = useState(1);

  // ĐỒNG BỘ LOCAL STATE KHI ĐỔI GIÁ TRỊ TỪ BÊN NGOÀI (HOẶC KHI ẤN CLEAR FILTER)
  useEffect(() => {
    setLocalMin(minPrice);
    setLocalMax(maxPrice);
  }, [minPrice, maxPrice]);

  // LOAD DATA
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          productApi.getAll(),
          categoryApi.getAll(),
        ]);
        setProducts(prodRes.data?.data || prodRes.data || []);
        setCategories((catRes.data?.data || catRes.data || []).filter(c => c.status === 1));
      } catch (err) {
        console.error('Lỗi load dữ liệu:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const uniqueSizes = useMemo(() => {
    const sizes = new Set();
    products.forEach(p => p.sizes?.forEach(s => sizes.add(s.name)));
    return Array.from(sizes);
  }, [products]);

  const uniqueToppings = useMemo(() => {
    const toppings = new Set();
    products.forEach(p => p.toppings?.forEach(t => toppings.add(t.name)));
    return Array.from(toppings);
  }, [products]);

  // RESET PAGE KHI FILTER ĐỔI
  useEffect(() => { 
    setPage(1); 
  }, [search, selectedCategory, minPrice, maxPrice, selectedSize, selectedTopping, statusFilter, sort]);

  // FILTER & SORT LOGIC
  const processedProducts = useMemo(() => {
    let result = [...products];

    if (search) result = result.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()));
    if (selectedCategory) result = result.filter(p => String(p.category_id) === String(selectedCategory));
    if (selectedSize) result = result.filter(p => p.sizes?.some(s => s.name === selectedSize));
    if (selectedTopping) result = result.filter(p => p.toppings?.some(t => t.name === selectedTopping));
    if (statusFilter === 'sale') result = result.filter(p => p.product_sale?.sale_price > 0);
    if (statusFilter === 'in_stock') result = result.filter(p => p.product_stores?.some(s => s.stock > 0) || p.stock > 0);

    result = result.filter(p => {
      const currentPrice = p.product_sale?.sale_price || p.price;
      return currentPrice >= minPrice && currentPrice <= maxPrice;
    });

    return result.sort((a, b) => {
      const priceA = a.product_sale?.sale_price || a.price;
      const priceB = b.product_sale?.sale_price || b.price;
      if (sort === 'price_asc') return priceA - priceB;
      if (sort === 'price_desc') return priceB - priceA;
      if (sort === 'discount') return (b.product_sale?.sale_percent || 0) - (a.product_sale?.sale_percent || 0);
      if (sort === 'popular') return (b.views || 0) - (a.views || 0);
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }, [products, search, selectedCategory, minPrice, maxPrice, selectedSize, selectedTopping, statusFilter, sort]);

  const totalPages = Math.ceil(processedProducts.length / PAGE_SIZE);
  const paginatedProducts = processedProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // XỬ LÝ KHI NGƯỜI DÙNG TỰ GÕ TAY VÀO Ô INPUT
  const handleMinInputChange = (e) => {
    const val = Number(e.target.value) || 0;
    setLocalMin(val);
    if (val <= localMax) {
      setMinPrice(val); // Kích hoạt bộ lọc ngay lập tức
    }
  };

  const handleMaxInputChange = (e) => {
    const val = Number(e.target.value) || 0;
    setLocalMax(val);
    if (val >= localMin) {
      setMaxPrice(val); // Kích hoạt bộ lọc ngay lập tức
    }
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setMinPrice(0);
    setMaxPrice(500000);
    setLocalMin(0);
    setLocalMax(500000);
    setSelectedSize('');
    setSelectedTopping('');
    setStatusFilter('');
    setSort('newest');
  };

  if (loading) {
    return (
      <div style={{ height: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '48px', height: '48px', border: '4px solid #e2e8f0', borderTopColor: '#f43f5e', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ color: '#4b5563', fontWeight: '500' }}>Đang chuẩn bị menu món ăn nóng hổi...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1440px', marginLeft: 'auto', marginRight: 'auto', padding: '32px 16px', fontFamily: 'sans-serif', backgroundColor: '#ffffff', minHeight: '100vh', boxSizing: 'border-box' }}>
      
      {/* HEADER BANNER */}
      <header style={{ textAlign: 'center', marginBottom: '40px', background: 'linear-gradient(to right, #fff1f2, #fff7ed)', padding: '32px 0', borderRadius: '24px', border: '1px solid #ffe4e6' }}>
        <h1 style={{ fontSize: '40px', fontWeight: '900', color: '#e11d48', marginBottom: '12px', letterSpacing: '-0.05em' }}>🍔 FASTFOOD MENU</h1>
        <p style={{ color: '#4b5563', fontSize: '18px', fontWeight: '500', margin: 0 }}>Giao hàng siêu tốc trong 15 phút • Nóng hổi và Tươi ngon mỗi ngày</p>
      </header>

      {/* MAIN CONTENT LAYOUT */}
      <div style={{ display: 'grid', gridTemplateColumns: 'window' && typeof window !== 'undefined' && window.innerWidth >= 1024 ? '300px 1fr' : '1fr', gap: '32px', alignItems: 'start' }}>
        
        {/* SIDEBAR BỘ LỌC */}
        <aside style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', position: 'sticky', top: '24px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: 0, fontWeight: '700', fontSize: '18px', color: '#1e293b' }}>Bộ lọc thông minh</h3>
            <button onClick={clearFilters} style={{ background: 'none', border: 'none', fontSize: '14px', color: '#e11d48', fontWeight: '600', textDecoration: 'underline', cursor: 'pointer' }}>Xóa tất cả</button>
          </div>

          {/* 1. Tìm kiếm */}
          <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: '700', fontSize: '14px', color: '#334155' }}>Tìm kiếm món ăn</label>
            <input 
              type="text" 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Nhập tên burger, gà rán..." 
              style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', boxSizing: 'border-box', outline: 'none' }} 
            />
          </div>

          {/* 2. Danh mục */}
          <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: '700', fontSize: '14px', color: '#334155' }}>Danh mục món</label>
            <select 
              value={selectedCategory} 
              onChange={e => setSelectedCategory(e.target.value)} 
              style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', cursor: 'pointer', outline: 'none' }}
            >
              <option value="">Tất cả danh mục</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* 3. BỘ LỌC KẾT HỢP SONG SONG: CẢ THANH KÉO VÀ NHẬP TAY */}
          <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: '700', fontSize: '14px', color: '#334155' }}>Khoảng giá (đ)</label>
            
            {/* Hàng ngang 2 ô gõ tay gọn gàng */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <input 
                type="number" 
                value={localMin === 0 ? '' : localMin} 
                onChange={handleMinInputChange}
                placeholder="Từ 0đ"
                style={{ width: '100%', padding: '8px 12px', fontSize: '13px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: '600', color: '#334155' }}
              />
              <span style={{ color: '#94a3b8', fontSize: '14px' }}>—</span>
              <input 
                type="number" 
                value={localMax === 500000 ? '500000' : localMax} 
                onChange={handleMaxInputChange}
                placeholder="Đến 500k"
                style={{ width: '100%', padding: '8px 12px', fontSize: '13px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: '600', color: '#334155' }}
              />
            </div>

            {/* Khung Slider Kép nằm ngay dưới */}
            <div style={{ position: 'relative', width: '100%', height: '6px', backgroundColor: '#e2e8f0', borderRadius: '9999px', marginTop: '8px', marginBottom: '8px' }}>
              
              {/* Dải màu đỏ nối động giữa 2 nút kéo */}
              <div 
                style={{
                  position: 'absolute',
                  height: '100%',
                  backgroundColor: '#f43f5e',
                  borderRadius: '9999px',
                  left: `${Math.max(0, Math.min(100, (localMin / 500000) * 100))}%`,
                  right: `${Math.max(0, Math.min(100, 100 - (localMax / 500000) * 100))}%`
                }}
              ></div>
              
              {/* Slider Min */}
              <input 
                type="range" 
                min="0" 
                max="500000" 
                step="5000"
                value={localMin} 
                onChange={(e) => {
                  const val = Math.min(Number(e.target.value), localMax - 15000);
                  setLocalMin(val);
                }}
                onMouseUp={() => setMinPrice(localMin)}
                onTouchEnd={() => setMinPrice(localMin)}
                className="pure-range-thumb"
                style={{ position: 'absolute', width: '100%', height: '6px', top: 0, left: 0, background: 'none', appearance: 'none', WebkitAppearance: 'none', pointerEvents: 'auto', cursor: 'pointer', margin: 0 }} 
              />
              
              {/* Slider Max */}
              <input 
                type="range" 
                min="0" 
                max="500000" 
                step="5000"
                value={localMax} 
                onChange={(e) => {
                  const val = Math.max(Number(e.target.value), localMin + 15000);
                  setLocalMax(val);
                }}
                onMouseUp={() => setMaxPrice(localMax)}
                onTouchEnd={() => setMaxPrice(localMax)}
                className="pure-range-thumb"
                style={{ position: 'absolute', width: '100%', height: '6px', top: 0, left: 0, background: 'none', appearance: 'none', WebkitAppearance: 'none', pointerEvents: 'auto', cursor: 'pointer', margin: 0 }} 
              />
            </div>

            {/* Tạo CSS tùy biến giao diện con chạy cho input range */}
            <style>{`
              .pure-range-thumb::-webkit-slider-thumb {
                appearance: none;
                WebkitAppearance: none;
                height: 16px;
                width: 16px;
                border-radius: 50%;
                background: #e11d48;
                border: 2px solid #ffffff;
                box-shadow: 0 2px 4px rgba(0,0,0,0.15);
                cursor: pointer;
                pointer-events: auto;
                position: relative;
                z-index: 30;
              }
              .pure-range-thumb::-moz-range-thumb {
                height: 16px;
                width: 16px;
                border-radius: 50%;
                background: #e11d48;
                border: 2px solid #ffffff;
                box-shadow: 0 2px 4px rgba(0,0,0,0.15);
                cursor: pointer;
                pointer-events: auto;
                position: relative;
                z-index: 30;
              }
            `}</style>
          </div>

          {/* 4. Kích thước (Size) */}
          {uniqueSizes.length > 0 && (
            <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontWeight: '700', fontSize: '14px', color: '#334155' }}>Kích thước (Size)</label>
              <select 
                value={selectedSize} 
                onChange={e => setSelectedSize(e.target.value)} 
                style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', cursor: 'pointer', outline: 'none' }}
              >
                <option value="">Tất cả kích thước</option>
                {uniqueSizes.map(size => <option key={size} value={size}>Size {size}</option>)}
              </select>
            </div>
          )}

          {/* 5. Topping */}
          {uniqueToppings.length > 0 && (
            <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontWeight: '700', fontSize: '14px', color: '#334155' }}>Topping đi kèm</label>
              <select 
                value={selectedTopping} 
                onChange={e => setSelectedTopping(e.target.value)} 
                style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', cursor: 'pointer', outline: 'none' }}
              >
                <option value="">Tất cả topping</option>
                {uniqueToppings.map(top => <option key={top} value={top}>+{top}</option>)}
              </select>
            </div>
          )}

          {/* 6. Ưu đãi */}
          <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: '700', fontSize: '14px', color: '#334155' }}>Ưu đãi độc quyền</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {['in_stock', 'sale'].map(s => {
                const isActive = statusFilter === s;
                return (
                  <button 
                    key={s} 
                    type="button"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: '500',
                      borderRadius: '12px',
                      border: '1px solid',
                      borderColor: isActive ? '#e11d48' : '#cbd5e1',
                      backgroundColor: isActive ? '#e11d48' : '#ffffff',
                      color: isActive ? '#ffffff' : '#334155',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      boxSizing: 'border-box'
                    }} 
                    onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
                  >
                    <span style={{ fontSize: '16px' }}>{s === 'sale' ? '🔥' : '📦'}</span>
                    {s === 'sale' ? 'Món ngon đang giảm giá' : 'Sẵn sàng giao ngay (Còn hàng)'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7. Sắp xếp */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: '700', fontSize: '14px', color: '#334155' }}>Sắp xếp theo</label>
            <select 
              value={sort} 
              onChange={e => setSort(e.target.value)} 
              style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', cursor: 'pointer', outline: 'none' }}
            >
              <option value="newest">Món mới nhất hệ thống</option>
              <option value="price_asc">Giá từ thấp đến cao</option>
              <option value="price_desc">Giá từ cao đến thấp</option>
              <option value="discount">Ưu đãi giảm giá nhiều nhất</option>
              <option value="popular">Món hot được yêu thích nhất</option>
            </select>
          </div>
        </aside>

        {/* DANH SÁCH SẢN PHẨM PHÍA BÊN PHẢI */}
        <main style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
            <p style={{ color: '#4b5563', fontWeight: '500', margin: 0 }}>Tìm thấy <span style={{ color: '#e11d48', fontWeight: '900' }}>{processedProducts.length}</span> món ăn đúng yêu cầu</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <button 
                type="button"
                style={{
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '700',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: viewMode === 'grid' ? '#ffffff' : 'transparent',
                  color: viewMode === 'grid' ? '#1e293b' : '#64748b',
                  boxShadow: viewMode === 'grid' ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none'
                }} 
                onClick={() => setViewMode('grid')}
              >
                📱 Lưới
              </button>
              <button 
                type="button"
                style={{
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '700',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: viewMode === 'list' ? '#ffffff' : 'transparent',
                  color: viewMode === 'list' ? '#1e293b' : '#64748b',
                  boxShadow: viewMode === 'list' ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none'
                }} 
                onClick={() => setViewMode('list')}
              >
                📖 Danh sách
              </button>
            </div>
          </div>

          {paginatedProducts.length > 0 ? (
            <div style={viewMode === 'grid' 
              ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' } 
              : { display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }
            }>
              {paginatedProducts.map(p => (
                <ProductCard key={p.id} product={p} viewMode={viewMode} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '80px 0', backgroundColor: '#f8fafc', borderRadius: '16px', border: '1px dashed #cbd5e1', color: '#64748b', fontWeight: '500', fontSize: '18px' }}>
              😢 Không tìm thấy món ăn nào phù hợp với bộ lọc hiện tại.
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div style={{ marginTop: '48px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)}
                style={{ padding: '8px 16px', fontSize: '14px', fontWeight: '600', border: '1px solid #cbd5e1', borderRadius: '12px', backgroundColor: '#ffffff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1 }}
              >
                Trước
              </button>
              {Array.from({ length: totalPages }, (_, i) => {
                const isCurrent = page === i + 1;
                return (
                  <button 
                    key={i + 1} 
                    style={{ width: '40px', height: '40px', fontSize: '14px', fontWeight: '700', borderRadius: '12px', border: isCurrent ? 'none' : '1px solid #cbd5e1', backgroundColor: isCurrent ? '#e11d48' : '#ffffff', color: isCurrent ? '#ffffff' : '#334155', cursor: 'pointer', boxShadow: isCurrent ? '0 4px 6px -1px rgba(244, 63, 94, 0.2)' : 'none' }} 
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                );
              })}
              <button 
                disabled={page === totalPages} 
                onClick={() => setPage(p => p - 1)}
                style={{ padding: '8px 16px', fontSize: '14px', fontWeight: '600', border: '1px solid #cbd5e1', borderRadius: '12px', backgroundColor: '#ffffff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1 }}
              >
                Sau
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}