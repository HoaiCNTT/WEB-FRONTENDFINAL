"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import productApi from "@/lib/api/productApi";
import productSaleApi from "@/lib/api/productSaleApi";
import Pagination from "@/components/Pagination";
import styles from "@/styles/dashboard/product-sales-create.module.css";

const PAGE_SIZE = 10;

export default function ProductSaleCreatePage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [activeSaleIds, setActiveSaleIds] = useState([]);

  const [selectedIds, setSelectedIds] = useState([]);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [type, setType] = useState("percent");
  const [value, setValue] = useState(20);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  /* ================= FETCH ================= */
  useEffect(() => {
    const fetchData = async () => {
      const resProducts = await productApi.getAll();
      const resSales = await productSaleApi.getAll();

      const productList =
        resProducts.data?.data || resProducts.data || [];
      const saleList =
        resSales.data?.data || resSales.data || [];

      setProducts(productList);

      setActiveSaleIds(
        saleList
          .filter((s) => s.is_active)
          .map((s) => s.product_id)
      );
    };

    fetchData();
  }, []);

  /* ================= FILTER ================= */
  const filtered = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const pageData = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  /* ================= SELECT ================= */
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  /* ================= PREVIEW ================= */
  const calcSale = (price) => {
    if (!price) return { sale: 0, percent: 0 };

    if (type === "percent") {
      const sale = Math.round(price * (1 - value / 100));
      return { sale, percent: value };
    }

    const percent = Math.round(100 - (value / price) * 100);
    return { sale: value, percent };
  };

  /* ================= VALIDATE TIME ================= */
  const isTimeInvalid = () => {
    if (!startDate || !endDate) return true;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    if (end <= now) return true;
    if (start >= end) return true;

    const diff =
      (end.getTime() - start.getTime()) /
      (1000 * 60 * 60 * 24);

    return diff < 1;
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!selectedIds.length) {
      alert("Chưa chọn sản phẩm nào");
      return;
    }

    if (isTimeInvalid()) {
      alert("Thời gian áp dụng không hợp lệ");
      return;
    }

    try {
      await Promise.all(
        selectedIds.map((id) => {
          const product = products.find((p) => p.id === id);
          const { sale, percent } = calcSale(product.price);

          return productSaleApi.create({
            product_id: id,
            sale_price: sale,
            sale_percent: percent,
            start_date: startDate,
            end_date: endDate,
            is_active: true,
          });
        })
      );

      alert("Tạo khuyến mãi thành công");
      router.push("/dashboard/product-sales");
    } catch (e) {
      console.error(e);
      alert("Có lỗi xảy ra");
    }
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>
        Thêm sản phẩm khuyến mãi
      </h1>

      {/* FILTER */}
      <div className={styles.filter}>
        <input
          className={styles.input}
          placeholder="Tìm sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className={styles.table}>
        <div className={styles.head}>
          <span></span>
          <span>Sản phẩm</span>
          <span>Giá gốc</span>
          <span>Giá sale</span>
        </div>

        {pageData.map((p) => {
          const disabled = activeSaleIds.includes(p.id);
          const { sale, percent } = calcSale(p.price);

          return (
            <div
              key={p.id}
              className={`${styles.row} ${
                disabled ? styles.disabled : ""
              }`}
            >
              <input
                type="checkbox"
                disabled={disabled}
                checked={selectedIds.includes(p.id)}
                onChange={() => toggleSelect(p.id)}
              />

              <div className={styles.product}>
                <img
                  src={p.thumbnail || "/placeholder.png"}
                  className={styles.thumb}
                />
                <span>{p.name}</span>
              </div>

              <span>
                {p.price.toLocaleString()} đ
              </span>

              <span>
                {sale.toLocaleString()} đ
                <small> (-{percent}%)</small>
              </span>
            </div>
          );
        })}
      </div>

      <Pagination
        page={page}
        setPage={setPage}
        totalPages={totalPages}
      />

      {/* SETTING */}
      <div className={styles.setting}>
        <h3>Thiết lập khuyến mãi</h3>

        <div className={styles.rowInput}>
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value)
            }
          >
            <option value="percent">
              Giảm %
            </option>
            <option value="price">
              Giá cố định
            </option>
          </select>

          <input
            type="number"
            value={value}
            onChange={(e) =>
              setValue(Number(e.target.value))
            }
          />
        </div>

        <div className={styles.rowInput}>
          <input
            type="datetime-local"
            value={startDate}
            onChange={(e) =>
              setStartDate(e.target.value)
            }
          />
          <input
            type="datetime-local"
            value={endDate}
            onChange={(e) =>
              setEndDate(e.target.value)
            }
          />
        </div>

        <button
          className={styles.submit}
          onClick={handleSubmit}
        >
          Tạo khuyến mãi
        </button>
      </div>
    </div>
  );
}
