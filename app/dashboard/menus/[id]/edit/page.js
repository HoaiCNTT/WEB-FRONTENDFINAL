"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import menuApi from "@/lib/api/menuApi";
import "@/styles/dashboard/MenuEdit.css";

export default function EditMenuPage() {
  const params = useParams();
  const router = useRouter();

  const menuId = Number(params.id); // 🔥 FIX 1

  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [link, setLink] = useState("");
  const [parentId, setParentId] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [status, setStatus] = useState(1);

  /* ================= FETCH MENU ================= */
  useEffect(() => {
    if (!menuId) return;

    const fetchMenu = async () => {
      try {
        const res = await menuApi.get(menuId);

        // 🔥 FIX 2: normalize response
        const m =
          res.data?.data ||
          res.data?.menu ||
          res.data;

        if (!m || !m.id) throw new Error("Menu not found");

        setTitle(m.title ?? "");
        setSlug(m.slug ?? "");
        setLink(m.link ?? "");
        setParentId(m.parent_id ?? "");
        setSortOrder(m.sort_order ?? 0);
        setStatus(m.status ? 1 : 0);
      } catch (e) {
        console.error("Fetch menu error:", e);
        alert("Menu not found");
        router.push("/dashboard/menus");
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, [menuId, router]);

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      title,
      slug,
      link,
      parent_id: parentId || null,
      sort_order: Number(sortOrder),
      status: Number(status),
    };

    try {
      await menuApi.update(menuId, payload);
      router.push("/dashboard/menus");
    } catch (e) {
      console.error("Update menu error:", e);
      alert("Update menu failed");
    }
  };

  if (loading) return <div className="ff-loading">Loading menu...</div>;

  /* ================= RENDER ================= */
  return (
    <div className="ff-container">
      <div className="ff-header">
        <h1 className="ff-title">✏️ Edit Menu #{menuId}</h1>
        <Link href="/dashboard/menus" className="ff-btn-back">
          ← Back
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="ff-form">
        <label>Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />

        <label>Slug</label>
        <input value={slug} onChange={(e) => setSlug(e.target.value)} />

        <label>Link</label>
        <input value={link} onChange={(e) => setLink(e.target.value)} />

        <label>Parent ID</label>
        <input value={parentId} onChange={(e) => setParentId(e.target.value)} />

        <label>Sort Order</label>
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        />

        <label>Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>

        <div className="ff-actions">
          <button type="submit" className="ff-btn-save">
            Update Menu
          </button>
          <Link href="/dashboard/menus" className="ff-btn-cancel">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
