"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import productApi from "@/lib/api/productApi";
import cartApi from "@/lib/api/cartApi";
import cartItemApi from "@/lib/api/cartItemApi";
import { isLoggedIn } from "@/lib/auth";
import ProductCard from "@/components/ProductCard";
import styles from "../../../../styles/(main)/product-detail.module.css";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [imageIndex, setImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [selectedAttributes, setSelectedAttributes] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loadingCart, setLoadingCart] = useState(false);

  /* ================= FETCH PRODUCT ================= */
  useEffect(() => {
    productApi
      .get(id)
      .then(res => setProduct(res.data ?? res))
      .catch(err =>
        console.error("Fetch product failed:", err)
      );
  }, [id]);

  /* ================= FETCH RELATED ================= */
  useEffect(() => {
    if (!product?.id || !product?.category_id) return;

    const fetchRelated = async () => {
      try {
        const res = await productApi.getAll();
        const allProducts = res.data?.data || res.data || [];

        const related = allProducts
          .filter(
            p =>
              p.category_id === product.category_id &&
              p.id !== product.id
          )
          .slice(0, 3);

        setRelatedProducts(
          related.length >= 3
            ? related
            : allProducts
                .filter(p => p.id !== product.id)
                .slice(0, 3)
        );
      } catch (err) {
        console.error("Fetch related failed:", err);
      }
    };

    fetchRelated();
  }, [product]);

  /* ================= AUTO SLIDE IMAGE ================= */
  useEffect(() => {
    if (!product?.images?.length) return;

    const timer = setInterval(() => {
      setImageIndex(i => (i + 1) % product.images.length);
    }, 3000);

    return () => clearInterval(timer);
  }, [product]);

  /* ================= FINAL PRICE ================= */
  const finalPrice = useMemo(() => {
  if (!product) return 0;

  // 1. Giá gốc (ưu tiên sale)
  let price = Number(
    product.product_sale?.sale_price ?? product.price
  );

  // 2. Size → chỉ lấy nếu lớn hơn
  if (selectedSize?.price) {
    const sizePrice = Number(selectedSize.price);
    if (sizePrice > price) {
      price = sizePrice;
    }
  }

  // 3. Topping → lấy cái topping cao nhất (nếu >)
  if (selectedToppings.length > 0) {
    const maxTopping = Math.max(
      ...selectedToppings.map(t => Number(t.price || 0))
    );
    if (maxTopping > price) {
      price = maxTopping;
    }
  }

  // 4. Attribute → tương tự topping
  if (selectedAttributes.length > 0) {
    const maxAttr = Math.max(
      ...selectedAttributes.map(a => Number(a.price || 0))
    );
    if (maxAttr > price) {
      price = maxAttr;
    }
  }

  return price * quantity;
}, [
  product,
  selectedSize,
  selectedToppings,
  selectedAttributes,
  quantity,
]);

  /* ================= ADD TO CART (GIỐNG CART DROPDOWN) ================= */
  const addToCart = async () => {
  if (!isLoggedIn()) {
    router.push(`/auth/login?redirect=/products/${id}`);
    return;
  }

  const raw = localStorage.getItem("user");
  if (!raw) {
    alert("Không tìm thấy user");
    return;
  }

  const user = JSON.parse(raw);
  setLoadingCart(true);

  try {
    // 1️⃣ LẤY CART PENDING
    const cartRes = await cartApi.getAll();
    const carts = cartRes.data.data || [];

    let myCart = carts.find(
      c => c.user_id === user.id && c.status === "pending"
    );

    // 2️⃣ TẠO CART NẾU CHƯA CÓ
    if (!myCart) {
      const createRes = await cartApi.create({
        user_id: user.id,
        status: "pending",
      });

      myCart = createRes.data.data ?? createRes.data;
    }

    // 3️⃣ PAYLOAD ĐÚNG
    const payload = {
      cart_id: myCart.id,
      product_id: product.id,
      quantity,
      options: {
        size_id: selectedSize?.id || null,
        topping_ids: selectedToppings.map(t => t.id),
        attribute_ids: selectedAttributes.map(a => a.id),
      },
    };

    console.log("CREATE CART ITEM:", payload);

    await cartItemApi.create(payload);

    alert("Đã thêm vào giỏ hàng!");
  } catch (err) {
    console.error("Add to cart failed:", err.response?.data || err);
    alert(
      err.response?.data?.message ??
        "Không thể thêm vào giỏ hàng"
    );
  } finally {
    setLoadingCart(false);
  }
};


  /* ================= BUY NOW ================= */
  const buyNow = async () => {
    await addToCart();
    router.push("/checkout");
  };

  if (!product) {
    return (
      <div className={styles.loading}>
        Đang tải sản phẩm...
      </div>
    );
  }

  const currentImage = product.images?.[imageIndex]?.url;

  return (
    <div className={styles.wrapper}>
      {/* IMAGE */}
      <div className={styles.imageBox}>
        {currentImage && (
          <img src={currentImage} alt={product.name} />
        )}
      </div>

      {/* INFO */}
      <div className={styles.info}>
        <h1>{product.name}</h1>
        <p className={styles.category}>
          {product.category?.name}
        </p>

        <div className={styles.price}>
          {finalPrice.toLocaleString()}đ
        </div>

        {/* SIZE */}
        {product.sizes?.length > 0 && (
          <div className={styles.block}>
            <h3>Chọn size</h3>
            <div className={styles.options}>
              {product.sizes.map(s => (
                <button
                  key={s.id}
                  className={
                    selectedSize?.id === s.id
                      ? styles.optionActive
                      : styles.option
                  }
                  onClick={() => setSelectedSize(s)}
                >
                  {s.name} +{s.price}đ
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TOPPING */}
        {product.toppings?.length > 0 && (
          <div className={styles.block}>
            <h3>Topping</h3>
            <div className={styles.options}>
              {product.toppings.map(t => {
                const checked = selectedToppings.some(
                  x => x.id === t.id
                );
                return (
                  <button
                    key={t.id}
                    className={
                      checked
                        ? styles.optionActive
                        : styles.option
                    }
                    onClick={() =>
                      setSelectedToppings(prev =>
                        checked
                          ? prev.filter(x => x.id !== t.id)
                          : [...prev, t]
                      )
                    }
                  >
                    {t.name} +{t.price}đ
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ATTRIBUTES */}
        {product.attributes?.length > 0 && (
          <div className={styles.block}>
            <h3>Thuộc tính</h3>
            <div className={styles.options}>
              {product.attributes.map(a => {
                const checked = selectedAttributes.some(
                  x => x.id === a.id
                );
                return (
                  <button
                    key={a.id}
                    className={
                      checked
                        ? styles.optionActive
                        : styles.option
                    }
                    onClick={() =>
                      setSelectedAttributes(prev =>
                        checked
                          ? prev.filter(x => x.id !== a.id)
                          : [...prev, a]
                      )
                    }
                  >
                    {a.name}
                    {a.price ? ` +${a.price}đ` : ""}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* QUANTITY */}
        <div className={styles.quantity}>
          <button
            onClick={() =>
              setQuantity(q => Math.max(1, q - 1))
            }
          >
            −
          </button>
          <span>{quantity}</span>
          <button onClick={() => setQuantity(q => q + 1)}>
            +
          </button>
        </div>

        {/* ACTIONS */}
        <div className={styles.actions}>
          <button
            className={styles.addCart}
            onClick={addToCart}
            disabled={loadingCart}
          >
            {loadingCart ? "Đang thêm..." : "Thêm vào giỏ"}
          </button>
          <button
            className={styles.buyNow}
            onClick={buyNow}
          >
            Mua ngay
          </button>
        </div>
      </div>

      {/* RELATED */}
      {relatedProducts.length > 0 && (
        <div className={styles.relatedSection}>
          <h2 className={styles.relatedTitle}>
            Sản phẩm liên quan
          </h2>
          <div className={styles.relatedGrid}>
            {relatedProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
