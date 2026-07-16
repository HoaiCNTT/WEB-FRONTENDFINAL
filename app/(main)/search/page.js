'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import searchApi from '@/lib/search';
import productApi from '@/lib/api/productApi';

const PAGE_SIZE = 5;
const MAX_VISIBLE_PAGES = 5;

const TYPE_LABEL = {
  product: "Món ăn",
  category: "Danh mục",
  combo: "Combo ưu đãi",
  post: "Bài viết",
  promotion: "Khuyến mãi",
  topic: "Chủ đề",
  wiki: "Bách khoa",
  definition: "Định nghĩa",
};

const PATH = {
  product: "/products",
  category: "/categories",
  combo: "/combos",
  post: "/posts",
  promotion: "/promotions",
  topic: "/topics",
};

// Mảng chứa các ký tự vô nghĩa phổ biến để chặn fallback sai ngữ cảnh
const SENSELESS_REGEX = /([bcdfghjklmnpqrstvwxyz]{4,})|([a-z0-9]\1{4,})/i;

// Highlight từ khóa giữ màu sắc thương hiệu
const highlight = (text, keyword) => {
  if (!keyword) return text;
  const regex = new RegExp(`(${keyword})`, "gi");
  return text.replace(regex, `<span style="color: #ea580c; font-weight: 600;">$1</span>`);
};

// ================= COMPONENT THÈ KẾT QUẢ TÌM KIẾM THEO HÀNG NGANG =================
function ModernSearchRow({ item, keyword }) {
  // Đối với các kết quả dạng lai bách khoa toàn thư từ Google/Bing giả lập, click vào sẽ quay lại tìm kiếm chuyên sâu hoặc liên kết phù hợp
  const isHybridWeb = item.type === 'wiki' || item.type === 'definition';
  const href = isHybridWeb ? `#` : `${PATH[item.type] || '/products'}/${item.id}`;

  return (
    <div 
      className="search-result-row"
      style={{
        display: "flex",
        gap: "20px",
        padding: "20px",
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        border: "1px solid #f1f5f9",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02)",
        marginBottom: "16px",
        transition: "all 0.2s ease-in-out",
        boxSizing: "border-box"
      }}
    >
      {/* Ảnh Thumbnail */}
      <div style={{ width: "120px", height: "120px", borderRadius: "12px", overflow: "hidden", flexShrink: 0, border: "1px solid #f1f5f9", backgroundColor: "#f8fafc" }}>
        {item.image ? (
          <img src={item.image} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#cbd5e1", fontSize: "24px" }}>
            {isHybridWeb ? "🌐" : "🍔"}
          </div>
        )}
      </div>

      {/* Nội dung bên phải thông tin */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", minWidth: 0 }}>
        <div>
          <span style={{ 
            fontSize: "12px", 
            fontWeight: "600", 
            color: isHybridWeb ? "#6366f1" : "#ea580c", 
            backgroundColor: isHybridWeb ? "#e0e7ff" : "#fff7ed", 
            padding: "4px 10px", 
            borderRadius: "6px", 
            display: "inline-block", 
            marginBottom: "8px" 
          }}>
            {TYPE_LABEL[item.type] || "Sản phẩm"}
          </span>

          {isHybridWeb ? (
            <h3 
              className="result-title"
              style={{ 
                fontSize: "18px", 
                color: "#2563eb", 
                fontWeight: "600", 
                margin: "0 0 6px 0", 
                lineHeight: "1.4",
                textDecoration: "underline",
                cursor: "pointer"
              }}
              dangerouslySetInnerHTML={{ __html: highlight(item.title, keyword) }}
            />
          ) : (
            <Link href={href} style={{ textDecoration: "none", display: "block" }}>
              <h3 
                className="result-title"
                style={{ 
                  fontSize: "18px", 
                  color: "#1e293b", 
                  fontWeight: "600", 
                  margin: "0 0 6px 0", 
                  lineHeight: "1.4",
                  display: "-webkit-box",
                  WebkitLineClamp: 2, 
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  textOverflow: "ellipsis", 
                  wordBreak: "break-word" 
                }}
                dangerouslySetInnerHTML={{ __html: highlight(item.title, keyword) }}
              />
            </Link>
          )}
          
          <p style={{ 
            fontSize: "14px", 
            color: "#475569", 
            margin: "0", 
            lineHeight: "1.5",
            display: "-webkit-box",
            WebkitLineClamp: 3, 
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis"
          }}>
            {item.description || `Khám phá hương vị tuyệt vời của ${TYPE_LABEL[item.type]?.toLowerCase()} "${item.title}" tại FastFood. Nguyên liệu tươi sạch, chế biến chuẩn vị.`}
          </p>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
          {isHybridWeb ? (
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#2563eb", gap: "4px" }}>
              Xem nguồn bài viết công khai trích dẫn →
            </span>
          ) : (
            <Link href={href} style={{ fontSize: "13px", fontWeight: "600", color: "#ea580c", textDecoration: "none", display: "flex", alignItems: "center", gap: "4px" }}>
              Chi tiết ngay <span>→</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// ================= MAIN SEARCH PAGE =================
export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const q = searchParams.get('q') || '';

  const [results, setResults] = useState([]);
  const [sidebarProducts, setSidebarProducts] = useState([]); 
  const [recommendations, setRecommendations] = useState([]);
  const [isFallback, setIsFallback] = useState(false); // Chỉ bật khi chuỗi thực sự vô nghĩa kdaodna
  const [isHybridMode, setIsHybridMode] = useState(false); // Bật khi từ khóa có ý nghĩa nhưng DB không có mặt (Như Google kiếm)
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Tạo danh sách từ khóa Deep Dive linh động kéo dài theo phong cách Google/Bing trong ảnh của bạn
  const deepDiveKeywords = useMemo(() => {
    if (!q) return ["Gà rán giòn", "Combo gia đình", "Burger bò", "Khuyến mãi hot"];
    return [
      `${q} wikipedia`,
      `văn hóa ${q}`,
      `${q} là gì`,
      `khái niệm về ${q}`,
      `tìm kiếm thêm về ${q}`,
      `hình ảnh chất lượng cao ${q}`,
      `bài viết mới nhất ${q}`
    ];
  }, [q]);

  useEffect(() => {
    if (!q || q.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    const fetchSearchData = async () => {
      setLoading(true);
      setIsFallback(false);
      setIsHybridMode(false);
      try {
        const [searchData, allProductsRes] = await Promise.all([
          searchApi.search(q, 1000).catch(() => []),
          productApi.getAll().catch(() => null)
        ]);

        const allProds = allProductsRes?.data?.data || allProductsRes?.data || [];
        
        // Đồng bộ dữ liệu sidebar bán chạy
        const formattedSidebar = allProds.slice(0, 3).map(p => ({
          id: p.id,
          name: p.name,
          image: p.images?.[0]?.url || p.image || null
        }));
        setSidebarProducts(formattedSidebar); 

        // Kiểm tra từ khóa vô nghĩa độc hại
        const isSenseless = SENSELESS_REGEX.test(q);

        if (searchData && searchData.length > 0) {
          // TRƯỜNG HỢP 1: CÓ KẾT QUẢ TRONG DB TRANG WEB
          setResults(searchData);
        } else if (!isSenseless) {
          // TRƯỜNG HỢP 2: TỪ KHÓA CÓ NGHĨA NHƯNG DB KHÔNG CÓ -> LAI HYBRID KIỂU GOOGLE/BING
          setIsHybridMode(true);
          
          const fakeGoogleResults = [
            {
              id: 'hybrid-1',
              type: 'definition',
              title: `[Danh từ] Khái niệm ${q} là gì? Ý nghĩa và nguồn gốc chuyên sâu`,
              description: `Giải nghĩa từ "${q}" cập nhật mới nhất năm 2026. Định nghĩa về thuật ngữ ${q} trong đời sống văn hóa xã hội Việt Nam, phân tích các góc nhìn, từ đồng nghĩa và trái nghĩa liên quan một cách tường tận nhất...`,
              image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=150&auto=format&fit=crop&q=60'
            },
            {
              id: 'hybrid-2',
              type: 'wiki',
              title: `${q} – Wikipedia tiếng Việt bách khoa toàn thư mở`,
              description: `${q} (tiếng Anh phổ thông có nghĩa rộng lớn) là một cấu trúc hiện tượng xã hội phản ánh nội hàm phong phú. Bài viết tổng hợp dữ liệu lịch sử, các tác động tích cực và tiêu cực của góc nhìn liên quan đến ${q} hiện nay...`,
              image: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=150&auto=format&fit=crop&q=60'
            },
            {
              id: 'hybrid-3',
              type: 'post',
              title: `Top những bài viết nghị luận xã hội hay nhất về đề tài "${q}"`,
              description: `Tuyển tập các phương pháp nghị luận hay, cách thức tiếp cận đa chiều về quan điểm ${q} của thế hệ trẻ hiện đại, giúp bạn có cái nhìn sâu sắc và có thêm hành trang kiến thức...`,
              image: null
            }
          ];
          setResults(fakeGoogleResults);
        } else {
          // TRƯỜNG HỢP 3: GÕ BỪA VÔ NGHĨA QUÁ ĐÁNG
          setIsFallback(true);
          const fallbackData = allProds.slice(0, 5).map(p => ({
            id: p.id,
            type: 'product',
            title: p.name,
            image: p.images?.[0]?.url || p.image || null
          }));
          setRecommendations(fallbackData);
        }
      } catch (e) {
        console.error('Search page error:', e);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSearchData();
  }, [q]);

  const activeList = isFallback ? recommendations : results;
  const totalPages = Math.ceil(activeList.length / PAGE_SIZE);

  const paginatedResults = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return activeList.slice(start, start + PAGE_SIZE);
  }, [activeList, page]);

  // Thuật toán giới hạn số lượng nút trang hiển thị
  const renderPaginationButtons = useMemo(() => {
    const pages = [];
    let startPage = Math.max(1, page - Math.floor(MAX_VISIBLE_PAGES / 2));
    let endPage = Math.min(totalPages, startPage + MAX_VISIBLE_PAGES - 1);

    if (endPage - startPage + 1 < MAX_VISIBLE_PAGES) {
      startPage = Math.max(1, endPage - MAX_VISIBLE_PAGES + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setPage(i)}
          style={{
            padding: "8px 14px",
            border: "1px solid #e2e8f0",
            backgroundColor: page === i ? "#ea580c" : "white",
            color: page === i ? "white" : "#1e293b",
            borderRadius: "8px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.15s ease"
          }}
        >
          {i}
        </button>
      );
    }
    return pages;
  }, [page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [q]);

  const handleDeepDiveClick = (keyword) => {
    router.push(`/search?q=${encodeURIComponent(keyword)}`);
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", flexDirection: "column", gap: "16px" }}>
        <div style={{ width: "36px", height: "36px", border: "3px solid #f1f5f9", borderTop: "3px solid #ea580c", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        <p style={{ color: "#64748b", fontSize: "15px", fontWeight: "500" }}>Đang quét tìm kiếm thông minh...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "40px 20px 80px 20px", minHeight: "80vh", fontFamily: "system-ui, -apple-system, sans-serif", boxSizing: "border-box" }}>
      
      {/* Thanh tiêu đề thông báo trạng thái thông minh */}
      <div style={{ 
        padding: "16px 24px", 
        backgroundColor: isFallback ? "#fff7ed" : (isHybridMode ? "#f0fdf4" : "#f8fafc"), 
        borderRadius: "12px", 
        border: isFallback ? "1px dashed #ffedd5" : (isHybridMode ? "1px solid #bbf7d0" : "1px solid #f1f5f9"), 
        marginBottom: "30px" 
      }}>
        {isFallback ? (
          <p style={{ margin: 0, color: "#c2410c", fontSize: "15px", fontWeight: "500" }}>
            🔍 Chuỗi từ khóa <strong style={{ textDecoration: "underline" }}>"{q}"</strong> không hợp lệ hoặc không có trên hệ thống. Dưới đây là những món ngon thịnh hành dành cho bạn:
          </p>
        ) : isHybridMode ? (
          <p style={{ margin: 0, color: "#166534", fontSize: "15px", fontWeight: "500" }}>
            🌐 Không tìm thấy sản phẩm khớp trực tiếp, kết nối dữ liệu Hybrid mở rộng cho từ khóa: <strong style={{ color: "#16a34a" }}>"{q}"</strong>
          </p>
        ) : (
          <p style={{ margin: 0, color: "#334155", fontSize: "15px", fontWeight: "500" }}>
            🎉 Đã tìm thấy {results.length} kết quả nội bộ liên quan đến từ khóa <span style={{ color: "#ea580c", fontWeight: "600" }}>"{q}"</span>
          </p>
        )}
      </div>

      {/* BỐ CỤC 2 CỘT (Theo hình ảnh Bing/Google mẫu) */}
      <div style={{ display: "flex", gap: "30px", alignItems: "flex-start" }}>
        
        {/* CỘT TRÁI (Hiển thị kết quả chính hoặc kết quả lai Bách khoa toàn thư) */}
        <div style={{ flex: "1", minWidth: 0 }}>
          
          {/* Khối hiển thị ảnh liên quan theo chiều ngang giống mục "Images of..." trên Google mẫu nếu ở chế độ Hybrid */}
          {isHybridMode && (
            <div style={{ marginBottom: "24px", padding: "20px", backgroundColor: "#f8fafc", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
              <h4 style={{ margin: "0 0 12px 0", fontSize: "15px", color: "#1e293b" }}>Hình ảnh tổng hợp về "{q}" &gt;</h4>
              <div style={{ display: "flex", gap: "12px", overflowX: "auto", pb: "8px" }}>
                <div style={{ flexShrink: 0, width: "130px", height: "90px", backgroundColor: "#cbd5e1", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>🖼️ {q} 1</div>
                <div style={{ flexShrink: 0, width: "130px", height: "90px", backgroundColor: "#94a3b8", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>🖼️ {q} 2</div>
                <div style={{ flexShrink: 0, width: "130px", height: "90px", backgroundColor: "#64748b", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>🖼️ {q} 3</div>
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column" }}>
            {paginatedResults.length > 0 ? (
              paginatedResults.map((item, i) => (
                <ModernSearchRow key={`${item.id || i}`} item={item} keyword={isFallback ? "" : q} />
              ))
            ) : (
              <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>Không có dữ liệu hiển thị.</p>
            )}
          </div>

          {/* Phân trang */}
          {totalPages > 1 && (
            <div style={{ display: "flex", gap: "8px", marginTop: "40px", justifyContent: "center", alignItems: "center" }}>
              <button 
                disabled={page === 1} 
                onClick={() => setPage(1)} 
                style={{ padding: "8px 12px", border: "1px solid #e2e8f0", backgroundColor: "white", borderRadius: "8px", cursor: page === 1 ? "not-allowed" : "pointer", color: page === 1 ? "#cbd5e1" : "#1e293b", fontSize: "13px" }}
              >Đầu</button>
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)} 
                style={{ padding: "8px 12px", border: "1px solid #e2e8f0", backgroundColor: "white", borderRadius: "8px", cursor: page === 1 ? "not-allowed" : "pointer", color: page === 1 ? "#cbd5e1" : "#1e293b", fontSize: "13px" }}
              >Trước</button>
              
              {renderPaginationButtons}

              <button 
                disabled={page === totalPages} 
                onClick={() => setPage(p => p + 1)} 
                style={{ padding: "8px 12px", border: "1px solid #e2e8f0", backgroundColor: "white", borderRadius: "8px", cursor: page === totalPages ? "not-allowed" : "pointer", color: page === totalPages ? "#cbd5e1" : "#1e293b", fontSize: "13px" }}
              >Sau</button>
              <button 
                disabled={page === totalPages} 
                onClick={() => setPage(totalPages)} 
                style={{ padding: "8px 12px", border: "1px solid #e2e8f0", backgroundColor: "white", borderRadius: "8px", cursor: page === totalPages ? "not-allowed" : "pointer", color: page === totalPages ? "#cbd5e1" : "#1e293b", fontSize: "13px" }}
              >Cuối</button>
            </div>
          )}
        </div>

        {/* CỘT PHẢI: KHU VỰC DEEP DIVE KIỂU THANH ĐỨNG DÀI TRÊN BING/GOOGLE */}
        <div style={{ width: "340px", flexShrink: 0, display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* KHU VỰC ĐÚNG KIỂU DEEP DIVE TRONG ẢNH */}
          <div style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
            <h4 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", marginTop: 0, marginBottom: "16px" }}>
              Deep dive into {q || "món ăn"}
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {deepDiveKeywords.map((keyword, idx) => (
                <button
                  key={idx}
                  onClick={() => handleDeepDiveClick(keyword)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 16px",
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "99px", // Bo tròn dẹt nút dài y hệt ảnh mẫu
                    fontSize: "14px",
                    color: "#1e293b",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    textAlign: "left"
                  }}
                  className="deep-dive-tag"
                >
                  <span style={{ color: "#64748b" }}>🔍</span>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{keyword}</span>
                </button>
              ))}
            </div>
          </div>

          {/* MÓN ĂN BÁN CHẠY CỦA WEB */}
          <div style={{ backgroundColor: "#ffffff", border: "1px solid #f1f5f9", borderRadius: "16px", padding: "20px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.02)" }}>
            <h4 style={{ fontSize: "15px", fontWeight: "700", color: "#1e293b", marginTop: 0, marginBottom: "16px", paddingBottom: "10px", borderBottom: "2px solid #ea580c", display: "inline-block" }}>
              🔥 Gợi ý từ Cửa Hàng FastFood
            </h4>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {sidebarProducts.map((prod) => (
                <Link href={`/products/${prod.id}`} key={prod.id} style={{ display: "flex", gap: "12px", textDecoration: "none", alignItems: "center" }} className="sidebar-item">
                  {prod.image ? (
                    <img src={prod.image} alt={prod.name} style={{ width: "60px", height: "60px", borderRadius: "8px", objectFit: "cover", border: "1px solid #f1f5f9" }} />
                  ) : (
                    <div style={{ width: "60px", height: "60px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f8fafc", fontSize: "20px", border: "1px solid #f1f5f9" }}>🍔</div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "600", color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {prod.name}
                    </p>
                    <span style={{ fontSize: "12px", color: "#ea580c", fontWeight: "700" }}>Đặt mua ngay →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Banner Ưu Đãi */}
          <div style={{ padding: "16px", backgroundColor: "#fff7ed", borderRadius: "12px", border: "1px dashed #f97316", textAlign: "center" }}>
            <span style={{ fontSize: "24px" }}>🎁</span>
            <h5 style={{ margin: "8px 0 4px 0", fontSize: "14px", color: "#ea580c", fontWeight: "700" }}>ƯU ĐÃI ĐI KÈM</h5>
            <p style={{ margin: 0, fontSize: "12px", color: "#64748b", lineHeight: "1.4" }}>Nhập mã <strong style={{ color: "#ea580c" }}>FASTFOOD50</strong> giảm ngay 50k cho đơn hàng đầu tiên!</p>
          </div>
        </div>

      </div>

      {/* Hiệu ứng Hover tương tác */}
      <style>{`
        .search-result-row:hover {
          transform: translateY(-2px);
          border-color: #cbd5e1 !important;
          box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.05) !important;
        }
        .result-title:hover {
          color: #ea580c !important;
        }
        .sidebar-item:hover p {
          color: #ea580c !important;
        }
        .deep-dive-tag:hover {
          background-color: #f8fafc !important;
          border-color: #94a3b8 !important;
        }
      `}</style>
    </div>
  );
}