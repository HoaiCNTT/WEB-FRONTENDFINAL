'use client';

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { comboApi } from "../../../lib/api/comboApi";
import ComboCard from "../../../components/ComboCard"; // giả sử bạn có ComboCard
import { useCart } from "../../../context/cartContext";

export default function ComboDetailPage() {
  const { id } = useParams();
  const [combo, setCombo] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchCombo = async () => {
      try {
        const data = await comboApi.getById(id);
        setCombo(data);
      } catch (err) {
        console.error("Lỗi lấy combo:", err);
      }
    };
    fetchCombo();
  }, [id]);

  const handleAddToCart = () => {
    addToCart({
      id: combo.id,
      name: combo.name,
      price: combo.price,
      quantity,
      type: 'combo',
    });
    alert("Đã thêm combo vào giỏ hàng!");
  };

  if (!combo) return <div className="text-center py-10">Đang tải combo...</div>;

  return (
    <div className="container mx-auto py-8 flex flex-col md:flex-row gap-8">
      {/* Ảnh combo */}
      <div className="md:w-1/2">
        {combo.image_url && (
          <img src={combo.image_url} alt={combo.name} className="w-full h-auto rounded-lg shadow" />
        )}
      </div>

      {/* Thông tin combo */}
      <div className="md:w-1/2 flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-red-600">{combo.name}</h1>
        <p className="text-gray-600">{combo.description}</p>
        <p className="text-xl font-bold text-red-500">{combo.price.toLocaleString()} đ</p>

        <div className="flex items-center gap-2 mt-2">
          <span className="font-semibold">Số lượng:</span>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="border rounded px-2 py-1 w-20"
          />
        </div>

        <button
          onClick={handleAddToCart}
          className="bg-red-600 text-white py-2 px-4 rounded mt-4 hover:bg-red-700 transition"
        >
          Thêm vào giỏ hàng
        </button>

        {/* Nếu combo có nhiều món bên trong */}
        {combo.items && combo.items.length > 0 && (
          <div className="mt-6">
            <h2 className="text-xl font-semibold mb-2">Các món trong combo:</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {combo.items.map((item) => (
                <ComboCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
