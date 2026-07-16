"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import voucherApi from "@/lib/api/voucherApi";
import productApi from "@/lib/api/productApi";

export default function EditVoucherPage() {
  const router = useRouter();
  const params = useParams();
  const voucherId = params.id;

  const [code, setCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [quantity, setQuantity] = useState(0);
  const [status, setStatus] = useState(true);
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [voucherRes, productsRes] = await Promise.all([
          voucherApi.get(voucherId),
          productApi.getAll()
        ]);

        const voucher = voucherRes.data;
        setCode(voucher.code);
        setDiscountAmount(voucher.discount_amount);
        setDiscountPercent(voucher.discount_percent);
        setQuantity(voucher.quantity);
        setStatus(voucher.status);
        setSelectedProducts(voucher.products?.map(p => p.id) || []);
        setProducts(productsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [voucherId]);

  const handleProductSelect = (id) => {
    setSelectedProducts(prev =>
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await voucherApi.update(voucherId, {
        code,
        discount_amount: discountAmount,
        discount_percent: discountPercent,
        quantity,
        status,
        product_ids: selectedProducts
      });
      router.push("/dashboard/vouchers");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Voucher</h1>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="block mb-1">Code</label>
          <input
            type="text"
            value={code}
            onChange={e => setCode(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label className="block mb-1">Discount Amount</label>
          <input
            type="number"
            value={discountAmount}
            onChange={e => setDiscountAmount(Number(e.target.value))}
            className="w-full border p-2 rounded"
            min={0}
          />
        </div>

        <div>
          <label className="block mb-1">Discount Percent</label>
          <input
            type="number"
            value={discountPercent}
            onChange={e => setDiscountPercent(Number(e.target.value))}
            className="w-full border p-2 rounded"
            min={0}
            max={100}
          />
        </div>

        <div>
          <label className="block mb-1">Quantity</label>
          <input
            type="number"
            value={quantity}
            onChange={e => setQuantity(Number(e.target.value))}
            className="w-full border p-2 rounded"
            min={0}
          />
        </div>

        <div>
          <label className="block mb-1">Status</label>
          <select
            value={status ? "active" : "inactive"}
            onChange={e => setStatus(e.target.value === "active")}
            className="w-full border p-2 rounded"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div>
          <label className="block mb-1">Products</label>
          <div className="border p-2 rounded max-h-48 overflow-y-auto">
            {products.map(p => (
              <label key={p.id} className="flex items-center space-x-2 mb-1">
                <input
                  type="checkbox"
                  checked={selectedProducts.includes(p.id)}
                  onChange={() => handleProductSelect(p.id)}
                />
                <span>{p.name}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving}
        >
          {saving ? "Saving..." : "Update Voucher"}
        </button>
      </form>
    </div>
  );
}
