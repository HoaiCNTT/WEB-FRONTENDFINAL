"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import productApi from "@/lib/api/productApi";

/* ==========================================================
   COMPONENT: IMAGE SLIDER
   ========================================================== */
function ImageSlider({ images }) {
  const [idx, setIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  if (!images || images.length === 0) {
    return (
      <div style={{ fontSize: '12px', color: '#94a3b8', width: '90px', height: '90px', background: '#f8fafc', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed #cbd5e1' }}>
        No Image
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'relative', width: '90px', height: '90px', borderRadius: '12px',
        overflow: 'hidden', border: '2px solid #e2e8f0', cursor: 'pointer',
        transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        transform: isHovered ? 'scale(1.05) rotate(3deg)' : 'scale(1)'
      }}
    >
      <img src={images[idx]?.url} alt="Product" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      
      {images.length > 1 && (
        <div style={{ position: 'absolute', bottom: '2px', left: 0, right: 0, display: 'flex', justifyContent: 'space-between', padding: '0 4px' }}>
          <button 
            onClick={(e) => { e.stopPropagation(); setIdx(i => (i === 0 ? images.length - 1 : i - 1)); }} 
            style={{ background: '#f59e0b', border: 'none', borderRadius: '4px', cursor: 'pointer', color: 'white', padding: '2px 6px', fontSize: '10px', fontWeight: 'bold' }}
          >
            &lt;
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setIdx(i => (i === images.length - 1 ? 0 : i + 1)); }} 
            style={{ background: '#f59e0b', border: 'none', borderRadius: '4px', cursor: 'pointer', color: 'white', padding: '2px 6px', fontSize: '10px', fontWeight: 'bold' }}
          >
            &gt;
          </button>
        </div>
      )}
    </div>
  );
}

/* ==========================================================
   MAIN PAGE: Quản lý Sản phẩm (Products Management)
   ========================================================== */
const PAGE_SIZE = 5;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  /* --- Các State Bộ Lọc --- */
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  
  // Nâng cấp Bộ lọc khoảng giá (Min - Max)
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(1000000);

  const [selectedAttr, setSelectedAttr] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedTopping, setSelectedTopping] = useState("");
  const [selectedIngredient, setSelectedIngredient] = useState("");

  /* --- Gọi API lấy dữ liệu --- */
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productApi.getAll();
      const baseList = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setProducts(baseList);
      
      baseList.forEach(async (p) => {
        const [attr, sz, top, ing, img] = await Promise.allSettled([
          productApi.getAttributes(p.id), 
          productApi.getSizes(p.id),
          productApi.getToppings(p.id), 
          productApi.getIngredients(p.id),
          productApi.getImages?.(p.id)
        ]);

        setProducts(prev => prev.map(item => item.id === p.id ? {
          ...item, 
          attributes: attr.status === 'fulfilled' ? (attr.value?.data?.data || attr.value?.data || []) : [], 
          sizes: sz.status === 'fulfilled' ? (sz.value?.data?.data || sz.value?.data || []) : [],
          toppings: top.status === 'fulfilled' ? (top.value?.data?.data || top.value?.data || []) : [], 
          ingredients: ing.status === 'fulfilled' ? (ing.value?.data?.data || ing.value?.data || []) : [],
          images: img?.status === 'fulfilled' ? (img.value?.data?.data || img.value?.data || []) : []
        } : item));
      });
    } catch (error) {
      console.error("Lỗi khi tải danh sách sản phẩm:", error);
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    fetchProducts(); 
  }, []);

  /* --- Tự động đưa về Trang 1 khi bộ lọc thay đổi --- */
  useEffect(() => {
    setPage(1);
  }, [search, status, priceMin, priceMax, selectedAttr, selectedSize, selectedTopping, selectedIngredient]);

  /* --- Thu thập danh sách các Option bộ lọc động --- */
  const filterOptions = useMemo(() => {
    const attrs = new Set();
    const sizes = new Set();
    const toppings = new Set();
    const ingredients = new Set();

    products.forEach(p => {
      p.attributes?.forEach(a => { if(a.name) attrs.add(a.name) });
      p.sizes?.forEach(s => { if(s.name) sizes.add(s.name) });
      p.toppings?.forEach(t => { if(t.name) toppings.add(t.name) });
      p.ingredients?.forEach(i => { if(i.name) ingredients.add(i.name) });
    });

    return {
      attributes: [...attrs],
      sizes: [...sizes],
      toppings: [...toppings],
      ingredients: [...ingredients]
    };
  }, [products]);

  /* ================= XỬ LÝ LỌC DỮ LIỆU NÂNG CAO ================= */
  const sortedProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase());

      let matchesStatus = true;
      if (status === "active") matchesStatus = p.status === 1;
      else if (status === "inactive") matchesStatus = p.status === 0;
      else if (status === "sale") matchesStatus = p.sale_price && p.sale_price > 0;

      // Logic lọc khoảng giá (Min <= Giá Hiện Tại <= Max)
      const currentPrice = p.sale_price ? p.sale_price : p.price;
      const matchesPrice = (currentPrice ?? 0) >= priceMin && (currentPrice ?? 0) <= priceMax;

      const matchesAttr = !selectedAttr || p.attributes?.some(a => a.name === selectedAttr);
      const matchesSize = !selectedSize || p.sizes?.some(s => s.name === selectedSize);
      const matchesTopping = !selectedTopping || p.toppings?.some(t => t.name === selectedTopping);
      const matchesIngredient = !selectedIngredient || p.ingredients?.some(i => i.name === selectedIngredient);

      return matchesSearch && matchesStatus && matchesPrice && matchesAttr && matchesSize && matchesTopping && matchesIngredient;
    });
  }, [products, search, status, priceMin, priceMax, selectedAttr, selectedSize, selectedTopping, selectedIngredient]);

  const paginated = sortedProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(sortedProducts.length / PAGE_SIZE);

  const handleClearFilters = () => {
    setSearch("");
    setStatus("");
    setPriceMin(0);
    setPriceMax(1000000);
    setSelectedAttr("");
    setSelectedSize("");
    setSelectedTopping("");
    setSelectedIngredient("");
  };

  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;
    try {
      await productApi.delete(id);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      alert("Xóa sản phẩm thất bại!");
    }
  };

  return (
    <div className="products-page">
      {/* HEADER QUẢN TRỊ */}
      <div className="page-header">
        <h1>Quản lý Sản phẩm</h1>
        <Link href="/dashboard/products/create" className="btn primary">+ Thêm Sản phẩm</Link>
      </div>

      {/* THANH BỘ LỌC ĐẦY ĐỦ */}
      <div className="admin-filters">
        <div className="filter-group main-search">
          <input 
            type="text"
            placeholder="🔍 Tìm tên sản phẩm..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>

        <div className="filter-group select-box">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Mọi trạng thái</option>
            <option value="active">🟢 Đang bán</option>
            <option value="inactive">🔴 Ẩn</option>
            <option value="sale">🔥 Giảm giá</option>
          </select>
        </div>

        <div className="filter-group select-box">
          <select value={selectedAttr} onChange={(e) => setSelectedAttr(e.target.value)}>
            <option value="">Thuộc tính (Attr)</option>
            {filterOptions.attributes.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>

        <div className="filter-group select-box">
          <select value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)}>
            <option value="">Kích cỡ (Size)</option>
            {filterOptions.sizes.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>

        <div className="filter-group select-box">
          <select value={selectedTopping} onChange={(e) => setSelectedTopping(e.target.value)}>
            <option value="">Toppings kèm</option>
            {filterOptions.toppings.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>

        <div className="filter-group select-box">
          <select value={selectedIngredient} onChange={(e) => setSelectedIngredient(e.target.value)}>
            <option value="">Nguyên liệu (Ing)</option>
            {filterOptions.ingredients.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>

        {/* BỘ LỌC KHOẢNG GIÁ KÉP (MIN - MAX SLIDER ĐỒNG BỘ) */}
        <div className="price-range-container">
          <div className="price-inputs">
            <span>Khoảng giá đ:</span>
            <b>{priceMin.toLocaleString()}đ</b>
            <span>-</span>
            <b>{priceMax.toLocaleString()}đ</b>
          </div>
          <div className="dual-slider-wrapper">
            {/* Thanh trượt trái (Min) */}
            <input 
              type="range" 
              min="0" 
              max="1000000" 
              step="10000" 
              value={priceMin} 
              onChange={(e) => {
                const val = Math.min(Number(e.target.value), priceMax - 10000); // Ngăn Min vượt quá Max
                setPriceMin(val);
              }} 
              className="slider-input original-thumb"
            />
            {/* Thanh trượt phải (Max) */}
            <input 
              type="range" 
              min="0" 
              max="1000000" 
              step="10000" 
              value={priceMax} 
              onChange={(e) => {
                const val = Math.max(Number(e.target.value), priceMin + 10000); // Ngăn Max tụt xuống thấp hơn Min
                setPriceMax(val);
              }} 
              className="slider-input secondary-thumb"
            />
          </div>
        </div>

        <button className="btn ghost reset-btn" onClick={handleClearFilters}>Đặt lại</button>
      </div>

      {/* DANH SÁCH SẢN PHẨM */}
      <div className="product-list">
        {loading && products.length === 0 ? (
          <div className="loading-state"><span className="loading-pulse">Đang tải danh sách món ăn...</span></div>
        ) : paginated.length === 0 ? (
          <div className="empty-state">Không tìm thấy sản phẩm nào khớp với bộ lọc của bạn 🍕</div>
        ) : (
          paginated.map((p) => (
            <div key={p.id} className="product-card">
              <div className="card-col col-img">
                <ImageSlider images={p.images} />
              </div>
              
              <div className="card-col col-main">
                <h3>{p.name}</h3>
                <div className="price-box">
                  <span className="price">
                    {p.sale_price ? `${p.sale_price.toLocaleString()}đ` : `${p.price.toLocaleString()}đ`}
                  </span>
                  {p.sale_price > 0 && (
                    <span className="old-price">{p.price.toLocaleString()}đ</span>
                  )}
                </div>
                <div style={{ marginTop: '8px' }}>
                  {p.status === 1 ? (
                    <span className="status-badge active">Đang bán</span>
                  ) : (
                    <span className="status-badge inactive">Đã ẩn</span>
                  )}
                </div>
              </div>

              <div className="card-col col-specs">
                <div className="meta-item">
                  <strong className="label-attr">Attr:</strong>
                  <div className="chips-container">
                    {p.attributes && p.attributes.length > 0 
                      ? p.attributes.map((a, i) => <span key={i} className="mini-chip">{a.name}</span>)
                      : <span className="none-text">None</span>
                    }
                  </div>
                </div>
                <div className="meta-item" style={{ marginTop: '10px' }}>
                  <strong className="label-size">Size:</strong>
                  <div className="chips-container">
                    {p.sizes && p.sizes.length > 0 
                      ? p.sizes.map((s, i) => <span key={i} className="mini-chip highlight">{s.name}</span>)
                      : <span className="none-text">None</span>
                    }
                  </div>
                </div>
              </div>

              <div className="card-col col-extras">
                <div className="meta-item">
                  <strong className="label-ing">Ing:</strong>
                  <div className="chips-container">
                    {p.ingredients && p.ingredients.length > 0 
                      ? p.ingredients.map((ing, i) => <span key={i} className="mini-chip gray">{ing.name}</span>)
                      : <span className="none-text">None</span>
                    }
                  </div>
                </div>
                <div className="meta-item" style={{ marginTop: '10px' }}>
                  <strong className="label-top">Top:</strong>
                  <div className="chips-container">
                    {p.toppings && p.toppings.length > 0 
                      ? p.toppings.map((t, i) => <span key={i} className="mini-chip orange">{t.name}</span>)
                      : <span className="none-text">None</span>
                    }
                  </div>
                </div>
              </div>

              <div className="card-col col-actions">
                <Link className="btn ghost sm" href={`/dashboard/products/${p.id}/edit`}>Edit</Link>
                <Link className="btn ghost sm accent" href={`/dashboard/products/${p.id}/images`}>Images</Link>
                <button className="btn danger sm" onClick={() => handleDelete(p.id)}>Del</button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* PHÂN TRANG */}
      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>←</button>
          <span>Trang {page} / {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>→</button>
        </div>
      )}

      {/* ==========================================================
         INTERNAL CSS STYLES (UPGRADED DUAL RANGE SLIDER)
         ========================================================== */}
      <style jsx global>{`
        .products-page {
          padding: 30px;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          max-width: 1400px;
          margin: 0 auto;
          background-color: #fcfcfc;
          color: #1e293b;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #f1f5f9;
          padding-bottom: 15px;
        }

        .page-header h1 {
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.75px;
          margin: 0;
        }

        .admin-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          background: #ffffff;
          padding: 20px;
          border-radius: 16px;
          margin-bottom: 24px;
          box-shadow: 0 4px 15px -3px rgba(0, 0, 0, 0.04);
          border: 1px solid #e2e8f0;
          align-items: center;
        }

        .filter-group input[type="text"],
        .filter-group select {
          width: 100%;
          padding: 10px 14px;
          border: 2px solid #f1f5f9;
          border-radius: 10px;
          font-size: 14px;
          background: #f8fafc;
          color: #475569;
          transition: all 0.3s ease;
        }

        .filter-group.main-search { flex: 1; min-width: 200px; }
        .filter-group.select-box { min-width: 140px; }

        .admin-filters input:focus,
        .admin-filters select:focus {
          border-color: #f59e0b;
          background: #fff;
          outline: none;
          box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.1);
        }

        /* CSS NÂNG CẤP THANH KÉO GIÁ RANGE KÉP (DUAL SLIDER) */
        .price-range-container {
          background: #fff9ed;
          padding: 8px 16px;
          border-radius: 12px;
          border: 1px solid #fde68a;
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 260px;
        }

        .price-inputs {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #b45309;
        }

        .price-inputs b {
          color: #ea580c;
        }

        .dual-slider-wrapper {
          position: relative;
          height: 16px;
          display: flex;
          align-items: center;
        }

        /* Tạo đường ray nền cố định */
        .dual-slider-wrapper::before {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          height: 5px;
          background: #fbd38d;
          border-radius: 3px;
          z-index: 1;
        }

        .slider-input {
          position: absolute;
          width: 100%;
          background: none;
          pointer-events: none;
          -webkit-appearance: none;
          appearance: none;
          margin: 0;
          z-index: 2;
        }

        /* Cho phép bắt sự kiện click chính xác vào nút kéo tròn */
        .slider-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          pointer-events: auto;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ea580c;
          cursor: pointer;
          border: 2px solid #fff;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }

        .slider-input::-moz-range-thumb {
          pointer-events: auto;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ea580c;
          cursor: pointer;
          border: 2px solid #fff;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }

        .reset-btn {
          height: 40px;
          padding: 0 16px !important;
        }

        /* --- CSS Danh sách món --- */
        .product-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .product-card {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #eef2f6;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.03);
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          
          display: grid;
          grid-template-columns: 110px 1.8fr 1.2fr 1.5fr 200px;
          align-items: center;
          gap: 20px;
          padding: 20px 24px;
        }

        .product-card::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 5px;
          background: #f59e0b;
        }

        .product-card:hover {
          transform: translateX(6px);
          box-shadow: 0 12px 20px -5px rgba(0, 0, 0, 0.08);
          border-color: #fde68a;
        }

        .card-col { display: flex; flex-direction: column; justify-content: center; }
        .col-main h3 { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 6px 0; }
        .price-box { display: flex; align-items: center; gap: 8px; }
        .price { font-size: 18px; font-weight: 800; color: #dc2626; }
        .old-price { font-size: 13px; text-decoration: line-through; color: #94a3b8; }

        .status-badge { display: inline-block; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px; }
        .status-badge.active { background: #dcfce7; color: #166534; }
        .status-badge.inactive { background: #fee2e2; color: #991b1b; }

        .meta-item { display: flex; flex-direction: column; gap: 4px; }
        .meta-item strong { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
        .label-attr { color: #2563eb; }
        .label-size { color: #b45309; }
        .label-ing { color: #475569; }
        .label-top { color: #ea580c; }

        .chips-container { display: flex; flex-wrap: wrap; gap: 4px; }
        .mini-chip { background: #f1f5f9; color: #334155; padding: 2px 8px; border-radius: 6px; font-size: 12px; font-weight: 500; border: 1px solid #e2e8f0; }
        .mini-chip.highlight { background: #fef3c7; color: #92400e; border-color: #fde68a; }
        .mini-chip.orange { background: #ffedd5; color: #9a3412; border-color: #fed7aa; }
        .mini-chip.gray { background: #f4f4f5; color: #27272a; border-color: #e4e4e7; }
        .none-text { font-size: 12px; color: #cbd5e1; font-style: italic; }

        .btn { padding: 10px 20px; font-size: 14px; font-weight: 600; border-radius: 10px; border: none; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; justify-content: center; gap: 6px; text-decoration: none; }
        .btn.primary { background: #1e293b; color: #fff; }
        .btn.primary:hover { background: #f59e0b; color: #fff; }
        .btn.ghost { background: #ffffff; color: #475569; border: 1px solid #e2e8f0; }
        .btn.ghost:hover { background: #f1f5f9; color: #0f172a; border-color: #cbd5e1; }
        .btn.ghost.accent:hover { color: #f59e0b; border-color: #f59e0b; background: #fffbeb; }
        .btn.danger { background: #fff1f2; color: #e11d48; border: 1px solid #ffe4e6; }
        .btn.danger:hover { background: #e11d48; color: #fff; }
        .btn.sm { padding: 6px 12px; font-size: 12px; border-radius: 8px; }
        .col-actions { display: flex; flex-direction: row; gap: 6px; justify-content: flex-end; }

        .pagination { margin-top: 35px; background: #fff; padding: 8px; border-radius: 50px; display: inline-flex; align-self: center; box-shadow: 0 4px 10px rgba(0,0,0,0.04); border: 1px solid #e2e8f0; position: relative; left: 50%; transform: translateX(-50%); align-items: center; }
        .pagination button { width: 36px; height: 36px; border-radius: 50%; border: none; background: transparent; color: #64748b; font-weight: 700; cursor: pointer; transition: all 0.2s; }
        .pagination button:not(:disabled):hover { background: #f59e0b; color: #fff; }
        .pagination button:disabled { opacity: 0.25; cursor: not-allowed; }
        .pagination span { padding: 0 15px; font-size: 13px; font-weight: 600; color: #334155; }

        .empty-state { text-align: center; padding: 50px; background: white; border-radius: 16px; border: 1px dashed #cbd5e1; color: #64748b; font-weight: 500; }
        .loading-state { text-align: center; padding: 4px; }
        .loading-pulse { color: #f59e0b; font-weight: 700; animation: pulse ease-in-out 1.5s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }

        @media (max-width: 1024px) {
          .product-card { grid-template-columns: 110px 1.5fr 1  fr 1fr; }
          .col-actions { grid-column: 1 / -1; border-top: 1px dashed #e2e8f0; padding-top: 12px; justify-content: flex-end; }
        }
      `}</style>
    </div>
  );
}