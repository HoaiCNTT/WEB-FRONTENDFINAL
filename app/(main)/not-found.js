"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import productApi from "../../lib/api/productApi";
import ProductCard from "@/components/ProductCard";

export default function NotFound() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRandomProducts = async () => {
      try {
        // ✅ gọi API random, backend chỉ trả 3 sản phẩm
        const res = await productApi.getRandom(3);

        // API Laravel thường trả về res.data.data
        setProducts(res.data?.data || []);
      } catch (error) {
        console.error("Failed to fetch products", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRandomProducts();
  }, []);

  return (
    <div className="not-found page min-h-screen flex flex-col items-center justify-center bg-gray-100">
      {/* 404 HEADER */}
      <h1 className="text-7xl font-bold">404</h1>
      <div className="text-6xl mt-4">🔍</div>

      <h2 className="text-2xl font-semibold mt-6">
        Trang bạn tìm không tồn tại
      </h2>

      <p className="max-w-xl mt-3 text-center">
        Có thể đường dẫn đã bị xoá hoặc sai. Nhưng bạn có thể thử các sản phẩm bên dưới 👇
      </p>

      <Link href="/" className="mt-6 underline text-blue-600">
        Quay về trang chủ
      </Link>

      {/* PRODUCT SUGGESTION */}
      <div className="w-full max-w-6xl mt-14 px-4">
        <h3 className="text-xl font-semibold mb-6 text-center">Có thể bạn sẽ thích</h3>

        {loading ? (
          <p className="text-center">Đang tải sản phẩm...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
