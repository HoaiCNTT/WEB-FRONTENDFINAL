"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import productSaleApi from "@/lib/api/productSaleApi";
import productApi from "@/lib/api/productApi";
import Pagination from "@/components/Pagination";
import styles from "../../../styles/dashboard/product-sales.module.css";

const PAGE_SIZE = 2;

export default function ProductSalesPage() {
  const router = useRouter();

  /* ================= STATE ================= */
  const [sales, setSales] = useState([]);
  const [originalSales, setOriginalSales] = useState([]);
  const [loading, setLoading] = useState(true);

  const [quickType, setQuickType] = useState("percent");
  const [quickValue, setQuickValue] = useState(20);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [originalTime, setOriginalTime] = useState({
    startDate: "",
    endDate: "",
  });

  // 🔍 FILTER
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // 📄 PAGINATION
  const [page, setPage] = useState(1);

  /* ================= FETCH ================= */
  const fetchSales = async () => {
  setLoading(true);
  try {
    const res = await productSaleApi.getAll();
    const baseList = Array.isArray(res.data)
      ? res.data
      : res.data?.data || [];

    if (baseList.length) {
      const start = baseList[0].start_date?.slice(0, 16) || "";
      const end = baseList[0].end_date?.slice(0, 16) || "";
      setStartDate(start);
      setEndDate(end);
      setOriginalTime({ startDate: start, endDate: end });
    }

    // init trước
    setSales(
      baseList.map((s) => ({
        ...s,
        product: null,
        images: [],
      }))
    );

    /* ================= FIX 429 ================= */
    const CONCURRENCY = 5; // số request tối đa cùng lúc

    const chunks = [];
    for (let i = 0; i < baseList.length; i += CONCURRENCY) {
      chunks.push(baseList.slice(i, i + CONCURRENCY));
    }

    for (const chunk of chunks) {
      await Promise.all(
        chunk.map(async (sale) => {
          try {
            const [product, imagesRes] = await Promise.all([
              productApi.get(sale.product_id),
              productApi.getImages(sale.product_id),
            ]);

            setSales((prev) =>
              prev.map((s) =>
                s.id === sale.id
                  ? {
                      ...s,
                      product,
                      images: imagesRes.data?.data || [],
                      sale_price:
                        s.sale_price ??
                        Math.round(product.price * 0.8),
                      sale_percent:
                        s.sale_percent ??
                        Math.round(
                          100 -
                            (Math.round(product.price * 0.8) /
                              product.price) *
                              100
                        ),
                    }
                  : s
              )
            );
          } catch (e) {
            console.error("Load product lỗi:", e);
          }
        })
      );
    }
  } catch (e) {
    console.error(e);
    setSales([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchSales();
  }, []);

  useEffect(() => {
    if (!loading && sales.length && !originalSales.length) {
      setOriginalSales(JSON.parse(JSON.stringify(sales)));
    }
  }, [loading, sales, originalSales.length]);

  /* ================= QUICK APPLY ================= */
  const applyQuick = () => {
    setSales((prev) =>
      prev.map((s) => {
        if (!s.product?.price) return s;

        const price = s.product.price;
        let sale_price = s.sale_price;
        let sale_percent = s.sale_percent;

        if (quickType === "percent") {
          sale_percent = quickValue;
          sale_price = Math.round(price * (1 - quickValue / 100));
        } else {
          sale_price = quickValue;
          sale_percent = Math.round(100 - (quickValue / price) * 100);
        }

        if (sale_price <= 0 || sale_price >= price) return s;

        return { ...s, sale_price, sale_percent };
      })
    );
  };

  /* ================= TIME & STATUS ================= */
  const now = new Date();
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;

  let campaignStatus = { label: "Chưa thiết lập", type: "none" };
  let timeError = "";

  if (start && end) {
    if (end < now) timeError = "Thời gian kết thúc phải ở tương lai";
    else if (start >= end)
      timeError = "Thời gian bắt đầu phải trước thời gian kết thúc";
    else if (end - start < 86400000)
      timeError = "Khuyến mãi tối thiểu 1 ngày";

    if (now < start)
      campaignStatus = { label: "⏳ Sắp diễn ra", type: "upcoming" };
    else if (now <= end)
      campaignStatus = { label: "🟢 Đang chạy", type: "running" };
    else campaignStatus = { label: "🔴 Đã kết thúc", type: "ended" };
  }

  const isEnded = campaignStatus.type === "ended";

  /* ================= FILTER + PAGINATION ================= */
  const filteredSales = useMemo(() => {
    let result = [...sales];

    if (search) {
      result = result.filter((s) =>
        s.product?.name
          ?.toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (statusFilter && start && end) {
      result = result.filter(() => {
        if (statusFilter === "upcoming") return now < start;
        if (statusFilter === "running")
          return now >= start && now <= end;
        if (statusFilter === "ended") return now > end;
        return true;
      });
    }

    return result;
  }, [sales, search, statusFilter, startDate, endDate]);

  const totalPages = Math.ceil(filteredSales.length / PAGE_SIZE);

  const paginatedSales = useMemo(() => {
    const from = (page - 1) * PAGE_SIZE;
    return filteredSales.slice(from, from + PAGE_SIZE);
  }, [filteredSales, page]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  /* ================= SAVE ================= */
  const hasInvalid = sales.some(
    (s) => s.product && s.sale_price >= s.product.price
  );

  const handleSave = async () => {
    if (hasInvalid || timeError) {
      alert("Dữ liệu không hợp lệ");
      return;
    }

    await Promise.all(
      sales.map((s) =>
        productSaleApi.update(s.id, {
          product_id: s.product_id,
          sale_price: s.sale_price,
          sale_percent: s.sale_percent,
          start_date: startDate,
          end_date: endDate,
          is_active: true,
        })
      )
    );

    alert("Lưu khuyến mãi thành công");
    setOriginalSales(JSON.parse(JSON.stringify(sales)));
    setOriginalTime({ startDate, endDate });
  };

  const totalDiscount = sales.reduce((sum, s) => {
    if (!s.product?.price || s.sale_price >= s.product.price)
      return sum;
    return sum + (s.product.price - s.sale_price);
  }, 0);

  if (loading)
    return <div className={styles.loading}>Đang tải dữ liệu...</div>;

  /* ================= RENDER ================= */
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Sản phẩm khuyến mãi</h1>

      <div className={styles.layout}>
        {/* LEFT */}
        <div className={styles.timeBox}>
          <h3>Thời gian áp dụng</h3>
          <div className={`${styles.status} ${styles[campaignStatus.type]}`}>
            {campaignStatus.label}
            </div>
          <label className={styles.label}>
            Thời gian bắt đầu
          </label>
          <input
            type="datetime-local"
            className={`${styles.input} ${
              timeError ? styles.error : ""
            }`}
            value={startDate}
            disabled={isEnded}
            onChange={(e) => setStartDate(e.target.value)}
          />

          <label className={styles.label}>
            Thời gian kết thúc
          </label>
          <input
            type="datetime-local"
            className={`${styles.input} ${
              timeError ? styles.error : ""
            }`}
            value={endDate}
            disabled={isEnded}
            onChange={(e) => setEndDate(e.target.value)}
          />
          {timeError && (
            <div className={styles.timeError}>
              {timeError}
              </div>
            )}

          <div className={styles.note}>
            Khuyến mãi sẽ tự động kết thúc.
            Sản phẩm trở về giá gốc.
          </div>
        </div>

        {/* RIGHT */}
        <div className={styles.productBox}>
          <div className={styles.productHeader}>
            <h3>Sản phẩm khuyến mãi</h3>

            <button
              className={styles.resetBtn}
              onClick={() => {
                setSales(JSON.parse(JSON.stringify(originalSales)));
                setStartDate(originalTime.startDate);
                setEndDate(originalTime.endDate);
              }}
            >
              Hoàn tác
            </button>

            <button
              className={styles.addBtn}
              onClick={() =>
                router.push("/dashboard/product-sales/create")
              }
            >
              + Thêm sản phẩm
            </button>

            <button
              className={styles.saveBtn}
              disabled={hasInvalid || isEnded}
              onClick={handleSave}
            >
              Lưu khuyến mãi
            </button>
          </div>

          {/* FILTER BAR */}
          <div className={styles.filters}>
            <input
              placeholder="🔍 Tìm sản phẩm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="upcoming">Sắp diễn ra</option>
              <option value="running">Đang chạy</option>
              <option value="ended">Đã kết thúc</option>
            </select>
          </div>

          {/* QUICK */}
          <div className={styles.quick}>
            <span>Thiết lập nhanh:</span>

            <select
              value={quickType}
              disabled={isEnded}
              onChange={(e) => setQuickType(e.target.value)}
            >
              <option value="percent">Giảm theo %</option>
              <option value="price">Giảm theo giá</option>
            </select>

            <input
              type="number"
              disabled={isEnded}
              value={quickValue}
              onChange={(e) => setQuickValue(Number(e.target.value))}
            />

            {quickType === "percent" && <span>%</span>}

            <button
              className={styles.quickBtn}
              disabled={isEnded}
              onClick={applyQuick}
            >
              Áp dụng tất cả
            </button>
          </div>

          {/* TABLE – GIỮ NGUYÊN UI CŨ */}
          <div className={styles.table}>
            <div className={styles.head}>
              <span>Sản phẩm</span>
              <span>Giá gốc</span>
              <span>Giá khuyến mãi</span>
              <span></span>
            </div>

            {paginatedSales.map((s) => (
              <div key={s.id} className={styles.row}>
                <div className={styles.product}>
                  <img
                    src={s.images?.[0]?.url || "/placeholder.png"}
                    className={styles.thumb}
                    alt=""
                  />
                  <span className={styles.name}>
                    {s.product?.name || "Đang tải..."}
                  </span>
                </div>

                <div className={styles.price}>
                  {s.product?.price?.toLocaleString()} đ
                </div>

                <div className={styles.sale}>
                  <input
                    type="number"
                    className={styles.saleInput}
                    disabled={isEnded}
                    value={s.sale_price || ""}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (value >= s.product.price) return;

                      setSales((prev) =>
                        prev.map((x) =>
                          x.id === s.id
                            ? {
                                ...x,
                                sale_price: value,
                                sale_percent: Math.round(
                                  100 -
                                    (value / x.product.price) *
                                      100
                                ),
                              }
                            : x
                        )
                      );
                    }}
                  />
                  <span className={styles.percent}>
                    -{s.sale_percent}%
                  </span>
                </div>

                <button
                  className={styles.delete}
                  onClick={() =>
                    setSales((prev) =>
                      prev.filter((x) => x.id !== s.id)
                    )
                  }
                >
                  🗑
                </button>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              page={page}
              setPage={setPage}
              totalPages={totalPages}
            />
          )}

          <div className={styles.summary}>
            Đã chọn <b>{sales.length}</b> sản phẩm
            <span>
              Tổng doanh thu dự kiến giảm ~{" "}
              <b>{totalDiscount.toLocaleString()} đ</b>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
