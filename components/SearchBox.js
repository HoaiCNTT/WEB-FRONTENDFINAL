"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import searchApi from "../lib/search";

// ================= CẤU HÌNH PHÂN LOẠI STYLE FASTFOOD =================
const TYPE = {
  product: "🍔 Món Ăn",
  category: "📂 Danh Mục",
  combo: "🎁 Combo Ưu Đãi",
  post: "📰 Bài Viết",
  promotion: "🔥 Khuyến Mãi",
  topic: "🏷️ Chủ Đề",
};

const PATH = {
  product: "/products",
  category: "/categories",
  combo: "/combos",
  post: "/posts",
  promotion: "/promotions",
  topic: "/topics",
};

const highlight = (text, keyword) => {
  if (!keyword) return text;
  const regex = new RegExp(`(${keyword})`, "gi");
  // Sử dụng style inline cho mark để không phụ thuộc tailwind
  return text.replace(regex, `<mark style="background-color: #fef3c7; color: #d97706; font-weight: 600; padding: 0 2px; border-radius: 2px;">$1</mark>`);
};

// ================= MAIN COMPONENT =================
export default function SearchBox() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const handle = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  useEffect(() => {
    if (!keyword || keyword.length < 3) {
      setResults([]);
      setOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchApi.search(keyword);
        setResults(data);
        setOpen(true);
      } catch (e) {
        console.error("Search error:", e);
        setResults([]);
        setOpen(false);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [keyword]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      router.push(`/search?q=${keyword}`);
      setOpen(false);
    }
  };

  return (
    // Ép chiều rộng cố định bằng style inline để thanh search không bị méo trên Header
    <div className="relative w-full" style={{ width: "260px", position: "relative" }} ref={ref}>
      <div className="relative flex items-center" style={{ display: "flex", alignItems: "center", position: "relative" }}>
        
        {/* Khống chế kích thước icon kính lúp bằng style inline cứng */}
        <svg
          className="absolute text-gray-400"
          style={{ position: "absolute", left: "12px", width: "18px", height: "18px", color: "#9ca3af", zIndex: 10 }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>

        {/* Ép padding-left để chữ không đè lên kính lúp */}
        <input
          type="text"
          placeholder="Tìm món ăn, combo..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all duration-200 shadow-inner"
          style={{
            width: "100%",
            padding: "8px 32px 8px 36px", // Trái 36px để né kính lúp, phải 32px để né nút X
            borderRadius: "9999px",
            border: "1px solid #e5e7eb",
            fontSize: "14px",
            backgroundColor: "#f9fafb",
            outline: "none"
          }}
        />

        {/* Nút xóa nhanh text gõ sai */}
        {keyword && (
          <button
            onClick={() => setKeyword("")}
            className="absolute text-gray-400 hover:text-gray-600 focus:outline-none"
            style={{ position: "absolute", right: "12px", background: "none", border: "none", cursor: "pointer", color: "#9ca3af" }}
          >
            <svg style={{ width: "14px", height: "14px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown đổ xuống khi tìm thấy kết quả */}
      {open && (
        <div 
          className="absolute bg-white rounded-2xl shadow-2xl border border-gray-100 max-h-96 overflow-y-auto z-[9999] p-2"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: "8px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            border: "1px solid #f3f4f6",
            maxHeight: "380px",
            overflowY: "auto",
            zIndex: 9999,
            padding: "8px"
          }}
        >
          {loading ? (
            <SearchSkeleton />
          ) : results.length > 0 ? (
            <SearchDropdown results={results} keyword={keyword} />
          ) : (
            <div style={{ padding: "16px", textAlign: "center" }}>
              <p style={{ fontSize: "14px", color: "#6b7280", fontWeight: 500 }}>Không tìm thấy "{keyword}"</p>
              <p style={{ fontSize: "12px", color: "#ea580c", marginTop: "4px" }}>Thử gõ từ khóa khác xem sao nhé! 🍕</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ================= DROPDOWN SUB-COMPONENT =================
function SearchDropdown({ results, keyword }) {
  const products = results.filter((item) => item.type === "product" || item.type === "combo");
  const others = results.filter((item) => item.type !== "product" && item.type !== "combo");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {products.length > 0 && (
        <div>
          <div style={{ padding: "8px 12px 4px", fontSize: "12px", fontWeight: "bold", color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            🍿 Món ngon thực đơn
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {products.map((item, i) => (
              <SearchItem key={`prod-${i}`} item={item} keyword={keyword} />
            ))}
          </div>
        </div>
      )}

      {others.length > 0 && (
        <div>
          <div style={{ padding: "8px 12px 4px", fontSize: "12px", fontWeight: "bold", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", borderTop: "1px solid #f9fafb", marginTop: "4px" }}>
            ✨ Thông tin liên quan
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {others.map((item, i) => (
              <SearchItem key={`oth-${i}`} item={item} keyword={keyword} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ================= ITEM SUB-COMPONENT =================
function SearchItem({ item, keyword }) {
  const href = `${PATH[item.type]}/${item.id}`;

  return (
    <Link
      href={href}
      className="group"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "8px",
        borderRadius: "12px",
        textDecoration: "none",
        transition: "all 0.15s"
      }}
    >
      <div style={{ width: "48px", height: "48px", flexShrink: 0, borderRadius: "8px", overflow: "hidden", backgroundColor: "#f3f4f6", border: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyCenter: "center" }}>
        {item.image ? (
          <img src={item.image} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ fontWeight: "bold", color: "#9ca3af", fontSize: "14px", textTransform: "uppercase" }}>
            {item.title?.[0]}
          </div>
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{ fontSize: "14px", fontWeight: 500, color: "#1f2937", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
          dangerouslySetInnerHTML={{
            __html: highlight(item.title, keyword),
          }}
        />
        <div style={{ marginTop: "2px" }}>
          <span style={{ display: "inline-block", padding: "2px 6px", backgroundColor: "#f3f4f6", color: "#4b5563", borderRadius: "4px", fontSize: "10px", fontWeight: 500 }}>
            {TYPE[item.type] || "💡 Khác"}
          </span>
        </div>
      </div>
    </Link>
  );
}

// ================= SKELETON LOADING SUB-COMPONENT =================
function SearchSkeleton() {
  return (
    <div style={{ padding: "4px", display: "flex", flexDirection: "column", gap: "8px" }}>
      {[1, 2, 3].map((i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px" }}>
          <div style={{ width: "44px", height: "44px", backgroundColor: "#e5e7eb", borderRadius: "8px", flexShrink: 0 }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ height: "14px", backgroundColor: "#e5e7eb", borderRadius: "4px", width: "75%" }} />
            <div style={{ height: "12px", backgroundColor: "#e5e7eb", borderRadius: "4px", width: "25%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}