"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import productSaleApi from "@/lib/api/productSaleApi";
import productApi from "@/lib/api/productApi";

import SalePriceBox from "../../components/SalePriceBox";
import TimeRangeBox from "../../components/TimeRangeBox";

import styles from "@/styles/dashboard/product-sales/edit.module.css";

export default function EditProductSalePage() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [form, setForm] = useState(null);

  useEffect(() => {
    const load = async () => {
      const saleRes = await productSaleApi.get(id);
      const sale = saleRes.data?.data || saleRes.data;

      const productRes = await productApi.get(sale.product_id);
      const product = productRes.data?.data || productRes.data;

      setProduct(product);
      setForm({
        sale_price: sale.sale_price,
        sale_percent: sale.sale_percent,
        start_date: sale.start_date?.slice(0, 16),
        end_date: sale.end_date?.slice(0, 16),
        is_active: sale.is_active,
      });
    };

    load();
  }, [id]);

  const save = async () => {
    if (Number(form.sale_price) >= product.price) {
      return alert("Giá sale không hợp lệ");
    }

    await productSaleApi.update(id, form);
    router.push("/dashboard/product-sales");
  };

  if (!form || !product) return <p>Loading...</p>;

  return (
    <div className={styles.page}>
      <h1>Sửa khuyến mãi</h1>

      <SalePriceBox product={product} form={form} setForm={setForm} />
      <TimeRangeBox form={form} setForm={setForm} />

      <label className={styles.active}>
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) =>
            setForm({ ...form, is_active: e.target.checked })
          }
        />
        Kích hoạt sale
      </label>

      <button className={styles.submit} onClick={save}>
        Lưu thay đổi
      </button>
    </div>
  );
}
