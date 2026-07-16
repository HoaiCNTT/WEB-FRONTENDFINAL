"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import categoryApi from "@/lib/api/categoryApi";
import topicApi from "@/lib/api/topicApi";
import postApi from "@/lib/api/postApi";
import productApi from "@/lib/api/productApi";
import menuApi from "@/lib/api/menuApi";

import "@/styles/dashboard/MenuCreate.css";

export default function CreateMenuPage() {
  const router = useRouter();

  const [source, setSource] = useState("");
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState("");

  const [parentId, setParentId] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [status, setStatus] = useState(1);

  /* ================= LOAD SOURCE ================= */
  useEffect(() => {
    const loadData = async () => {
      if (!source) return;

      let res;
      if (source === "category") res = await categoryApi.getAll();
      if (source === "topic") res = await topicApi.getAll();
      if (source === "page") res = await postApi.getAll({ type: "page" });
      if (source === "product") res = await productApi.getAll();

      const data = Array.isArray(res.data)
      ? res.data
      : res.data?.data || [];

    setItems(data);
    };

    loadData();
  }, [source]);

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedId) return alert("Please select an item");

    const item = items.find((i) => i.id === Number(selectedId));

    let payload = {
      title: item.title || item.name,
      slug: item.slug,
      parent_id: parentId || null,
      sort_order: sortOrder,
      status,
      link: "",
    };

    // map link theo source
    if (source === "category") payload.link = `/category/${item.slug}`;
    if (source === "topic") payload.link = `/topic/${item.slug}`;
    if (source === "page") payload.link = `/page/${item.slug}`;
    if (source === "product") payload.link = `/product/${item.slug}`;

    try {
      await menuApi.create(payload);
      router.push("/dashboard/menus");
    } catch (e) {
      alert("Create menu failed");
    }
  };

  /* ================= RENDER ================= */
  return (
    <div className="ff-container">
      <h1 className="ff-title">➕ Create Menu</h1>

      <form onSubmit={handleSubmit} className="ff-form">

        {/* SOURCE */}
        <label>Source</label>
        <select value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="">-- Select source --</option>
          <option value="category">Category</option>
          <option value="topic">Topic</option>
          <option value="page">Page</option>
          <option value="product">Product</option>
        </select>

        {/* ITEM */}
        {source && (
          <>
            <label>Item</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              <option value="">-- Select item --</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title || i.name}
                </option>
              ))}
            </select>
          </>
        )}

        {/* PARENT */}
        <label>Parent ID</label>
        <input
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          placeholder="Optional"
        />

        {/* ORDER */}
        <label>Sort Order</label>
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        />

        {/* STATUS */}
        <label>Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>

        <button type="submit" className="ff-btn-create">
          Save Menu
        </button>
      </form>
    </div>
  );
}
