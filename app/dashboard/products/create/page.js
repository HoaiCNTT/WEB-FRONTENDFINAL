"use client";

import "../../../../styles/dashboard/create-product.css";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import productApi from "@/lib/api/productApi";
import categoryApi from "@/lib/api/categoryApi";
import attributeApi from "@/lib/api/attributeApi";
import ingredientApi from "@/lib/api/ingredientApi";
import sizeApi from "@/lib/api/sizeApi";
import toppingApi from "@/lib/api/toppingApi";

export default function CreateProductPage() {
  const router = useRouter();
  const editorRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [ingredientOpen, setIngredientOpen] = useState(false);
  const [toppingOpen, setToppingOpen] = useState(false);

  const [categories, setCategories] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [toppings, setToppings] = useState([]);

  const [form, setForm] = useState({
    name: "",
    category_id: null,
    price: "",
    description: "",
    status: 1,
    attributes: [],
    ingredients: [],
    sizes: [],
    toppings: [],
  });

  // Load dữ liệu chọn
  useEffect(() => {
    Promise.all([
      categoryApi.getAll(),
      attributeApi.getAll(),
      ingredientApi.getAll(),
      sizeApi.getAll(),
      toppingApi.getAll()
    ]).then(([c, a, i, s, t]) => {
      setCategories(c.data?.data || []);
      setAttributes(a.data?.data || []);
      setIngredients(i.data?.data || []);
      setSizes(s.data?.data || []);
      setToppings(t.data?.data || []);
    });
  }, []);

  // Handle input chung
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]:
        name === "category_id"
          ? value === "" ? null : Number(value)
          : name === "status"
          ? Number(value)
          : value
    });
  };

  // Toggle chọn pivot IDs
  const toggleArrayValue = (key, id) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(id)
        ? prev[key].filter((x) => x !== id)
        : [...prev[key], id]
    }));
  };

  /* ===== EDITOR ===== */
  const exec = (cmd) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, null);
  };

  const handleEditorInput = () => {
    setForm((prev) => ({
      ...prev,
      description: editorRef.current.innerHTML
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Payload chỉ có ID pivot, không price/value/quantity, không images
      const payload = {
        name: form.name,
        category_id: form.category_id,
        price: Number(form.price),
        description: editorRef.current.innerHTML,
        status: form.status,
        sizes: form.sizes,
        toppings: form.toppings,
        attributes: form.attributes,
        ingredients: form.ingredients,
      };

      await productApi.create(payload);

      router.push("/dashboard/products");
    } catch (err) {
      console.error("Create product failed:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="create-product">
      <form onSubmit={handleSubmit}>
        <div className="header">
          <h1>Thêm sản phẩm mới</h1>
          <button className="btn primary" disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu sản phẩm"}
          </button>
        </div>

        <div className="layout">
          {/* LEFT */}
          <div className="left">
            <section className="card">
              <h3>Thông tin chung</h3>
              <input
                name="name"
                placeholder="Tên sản phẩm"
                value={form.name}
                onChange={handleChange}
              />
            </section>

            <section className="card">
              <h3>Nội dung chi tiết</h3>
              <div className="editor">
                <div className="editor-toolbar">
                  <button type="button" onClick={() => exec("bold")}><b>B</b></button>
                  <button type="button" onClick={() => exec("italic")}><i>I</i></button>
                  <button type="button" onClick={() => exec("underline")}><u>U</u></button>
                  <span className="divider" />
                  <button type="button" onClick={() => exec("insertUnorderedList")}>• List</button>
                  <button type="button" onClick={() => exec("insertOrderedList")}>1. List</button>
                  <span className="divider" />
                  <button type="button" onClick={() => exec("removeFormat")}>Clear</button>
                </div>

                <div
                  ref={editorRef}
                  className="editor-content"
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleEditorInput}
                  placeholder="Nhập nội dung chi tiết sản phẩm..."
                />
              </div>
            </section>

            {/* ATTRIBUTES */}
            <section className="card">
              <h3>Thuộc tính</h3>
              <div className="checkbox-group">
                {attributes.map((a) => (
                  <label key={a.id} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={form.attributes.includes(a.id)}
                      onChange={() => toggleArrayValue("attributes", a.id)}
                    />
                    {a.name}
                  </label>
                ))}
              </div>
            </section>

            {/* INGREDIENTS */}
            <section className="card">
              <h3>Thành phần</h3>
              <div className="multi-select">
                <div
                  className="multi-select-input"
                  onClick={() => setIngredientOpen(!ingredientOpen)}
                >
                  {form.ingredients.length === 0 && <span className="placeholder">Chọn thành phần</span>}
                  {form.ingredients.map((id) => {
                    const item = ingredients.find((i) => i.id === id);
                    return (
                      <span key={id} className="chip">
                        {item?.name}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleArrayValue("ingredients", id);
                          }}
                        >×</button>
                      </span>
                    );
                  })}
                </div>
                {ingredientOpen && (
                  <div className="multi-select-dropdown">
                    {ingredients.map((i) => (
                      <div key={i.id} className="option" onClick={() => toggleArrayValue("ingredients", i.id)}>
                        {i.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT */}
          <div className="right">
            <section className="card">
              <h3>Danh mục</h3>
              <select name="category_id" value={form.category_id ?? ""} onChange={handleChange}>
                <option value="">Chọn danh mục</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </section>

            <section className="card">
              <h3>Giá sản phẩm</h3>
              <input type="number" name="price" value={form.price} onChange={handleChange} />
            </section>

            <section className="card">
              <h3>Size</h3>
              <div className="checkbox-group">
                {sizes.map((s) => (
                  <label key={s.id} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={form.sizes.includes(s.id)}
                      onChange={() => toggleArrayValue("sizes", s.id)}
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            </section>

            <section className="card">
              <h3>Topping</h3>
              <div className="multi-select">
                <div
                  className="multi-select-input"
                  onClick={() => setToppingOpen(!toppingOpen)}
                >
                  {form.toppings.length === 0 && <span className="placeholder">Chọn topping</span>}
                  {form.toppings.map((id) => {
                    const item = toppings.find((t) => t.id === id);
                    return (
                      <span key={id} className="chip">
                        {item?.name}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleArrayValue("toppings", id);
                          }}
                        >×</button>
                      </span>
                    );
                  })}
                </div>
                {toppingOpen && (
                  <div className="multi-select-dropdown">
                    {toppings.map((t) => (
                      <div key={t.id} className="option" onClick={() => toggleArrayValue("toppings", t.id)}>
                        {t.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="card">
              <h3>Hiển thị</h3>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value={1}>Bật</option>
                <option value={0}>Tắt</option>
              </select>
            </section>
          </div>
        </div>
      </form>
    </div>
  );
}
