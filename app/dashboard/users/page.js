"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import userApi from "@/lib/api/userApi";
import Pagination from "@/components/Pagination";

const AVATAR_PLACEHOLDER = "/images/avatar-placeholder.png";
const PAGE_SIZE = 4; 

export default function UserPage() {
  // ================= DATA =================
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= FILTER =================
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  // ================= PAGINATION =================
  const [page, setPage] = useState(1);

  /* ================= FETCH USERS ================= */
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await userApi.getAll();
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];

      setItems(list);
    } catch (e) {
      console.error("Fetch users error:", e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ================= FILTER ================= */
  const filteredItems = useMemo(() => {
    let result = [...items];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) =>
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.username?.toLowerCase().includes(q) ||
          u.phone?.toLowerCase().includes(q)
      );
    }

    if (status === "active") result = result.filter((u) => u.status === 1);
    if (status === "inactive") result = result.filter((u) => u.status === 0);
    if (status === "banned") result = result.filter((u) => u.status === 2);

    return result;
  }, [items, search, status]);

  /* ================= SORT ================= */
  const sortedItems = useMemo(() => {
    return [...filteredItems].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }, [filteredItems]);

  /* ================= PAGINATION ================= */
  const totalPages = Math.ceil(sortedItems.length / PAGE_SIZE);

  const paginatedItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedItems.slice(start, start + PAGE_SIZE);
  }, [sortedItems, page]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  /* ================= ACTIONS (ĐÃ SỬA) ================= */
  const handleDelete = async (id) => {
    if (!confirm("Xóa người dùng này?")) return;
    try {
      await userApi.delete(id);
      setItems((prev) => prev.filter((u) => u.id !== id));
    } catch (e) {
      console.error(e);
      alert("Xóa thất bại");
    }
  };
  const handleUpdateStatus = async (user, newStatus) => {
  try {
    await userApi.updateStatus(user.id, newStatus);

    setItems((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, status: newStatus } : u
      )
    );
  } catch (e) {
    console.error(e);
    alert("Cập nhật trạng thái thất bại");
  }
};

  if (loading) {
    return (
      <div className="ff-loading-container">
        <div className="ff-loading-box">
          <div className="ff-spinner"></div>
          <p>Đang tải dữ liệu hệ thống...</p>
        </div>
        <style jsx>{`
          .ff-loading-container { display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #fffcf5; }
          .ff-loading-box { text-align: center; }
          .ff-spinner { width: 50px; height: 50px; border: 5px solid #ffca28; border-top-color: #d32f2f; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px; }
          p { font-size: 20px; color: #3e2723; font-weight: 700; }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div className="ff-page">
      {/* lOAD STYLES CHUNG */}
      <style jsx global>{`
        .ff-page {
          padding: 2.5rem;
          background-color: #fffbf0; 
          min-height: 100vh;
          font-family: 'Poppins', 'Segoe UI', system-ui, sans-serif;
          color: #3e2723;
          max-width: 1400px;
          margin: 0 auto;
        }

        /* HEADER */
        .ff-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
          border-bottom: 3px solid #ffe082;
          padding-bottom: 1.5rem;
        }

        .ff-header h1 {
          font-size: 2.6rem;
          font-weight: 900;
          color: #d32f2f;
          text-transform: uppercase;
          letter-spacing: -0.5px;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .ff-header h1::before {
          content: "🍔";
          font-size: 2.8rem;
        }

        .ff-addBtn {
          background: #d32f2f;
          color: #fff !important;
          padding: 14px 30px;
          border-radius: 16px;
          text-decoration: none;
          font-size: 17px;
          font-weight: 800;
          text-transform: uppercase;
          transition: all 0.2s ease-in-out;
          box-shadow: 0 4px 0 #b71c1c;
          display: inline-flex;
          align-items: center;
        }

        .ff-addBtn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 0 #b71c1c;
          background: #e53935;
        }

        /* FILTERS */
        .ff-filters {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 20px;
          margin-bottom: 30px;
          background: #ffffff;
          padding: 20px;
          border-radius: 20px;
          box-shadow: 0 4px 15px rgba(62, 39, 35, 0.04);
          border: 1px solid #fff3e0;
        }

        .ff-input-wrap, .ff-select-wrap {
          position: relative;
        }

        .ff-filters input, .ff-filters select {
          width: 100%;
          padding: 15px 22px;
          border: 2px solid #ffe082;
          border-radius: 14px;
          outline: none;
          font-family: inherit;
          font-size: 16px;
          font-weight: 600;
          background: #fffdf9;
          color: #3e2723;
          transition: all 0.2s;
          box-sizing: border-box;
        }

        .ff-filters input:focus, .ff-filters select:focus {
          border-color: #d32f2f;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(211, 47, 47, 0.1);
        }

        /* LIST & CARDS */
        .ff-list {
          display: flex;
          flex-direction: column;
          gap: 22px;
          margin-bottom: 35px;
        }

        .ff-card {
          display: grid;
          grid-template-columns: 110px 1fr 160px;
          gap: 30px;
          padding: 28px;
          background: #ffffff;
          border-radius: 22px;
          border: 1px solid #ffe8cc;
          box-shadow: 0 8px 24px rgba(211, 47, 47, 0.02);
          align-items: center;
          transition: all 0.2s ease;
        }

        .ff-card:hover {
          transform: translateY(-3px);
          border-color: #ffb300;
          box-shadow: 0 12px 28px rgba(62, 39, 35, 0.08);
        }

        .ff-avatarWrap {
          display: flex;
          justify-content: center;
        }

        .ff-avatar {
          width: 95px;
          height: 95px;
          border-radius: 24px;
          object-fit: cover;
          background: #fff8e1;
          border: 3.5px solid #ffca28;
        }

        .ff-info {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .ff-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .ff-name {
          font-size: 24px;
          font-weight: 800;
          color: #2b1714;
          margin: 0;
        }

        /* STATUS BADGES */
        .ff-status {
          font-weight: 800;
          font-size: 13px;
          padding: 6px 16px;
          border-radius: 8px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .ff-status.active { background-color: #e8f5e9; color: #2e7d32; border: 1px solid #c8e6c9; }
        .ff-status.inactive { background-color: #f5f5f5; color: #616161; border: 1px solid #e0e0e0; }
        .ff-status.banned { background-color: #ffebee; color: #c62828; border: 1px solid #ffcdd2; }

        /* DETAILS MATRIX */
        .ff-meta {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px 40px;
          font-size: 15px;
          color: #5d4037;
          background: #fffbf5;
          padding: 12px 20px;
          border-radius: 12px;
          border-left: 4px solid #ffca28;
        }

        .ff-meta b {
          color: #d32f2f;
          font-weight: 700;
          margin-right: 4px;
        }

        /* TAGS SECTION */
        .ff-tags {
          display: flex;
          gap: 40px;
          font-size: 14px;
          color: #795548;
          padding-top: 4px;
        }
        
        .ff-tags b {
          color: #3e2723;
        }

        /* ACTION BUTTONS PANEL */
        .ff-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
          align-items: stretch;
        }

        .ff-btn-edit, .ff-btn-delete, .ff-btn-ban, .ff-btn-unban {
          font-size: 14px;
          font-weight: 800;
          padding: 11px;
          border-radius: 12px;
          cursor: pointer;
          border: none;
          text-align: center;
          text-transform: uppercase;
          transition: all 0.15s ease;
          text-decoration: none;
        }

        .ff-btn-edit {
          background-color: #ffca28;
          color: #3e2723 !important;
        }
        .ff-btn-edit:hover { background-color: #ffb300; }

        .ff-btn-delete {
          background-color: #fff1f0;
          color: #d32f2f;
          border: 1px solid #ffccc7;
        }
        .ff-btn-delete:hover { background-color: #d32f2f; color: #fff; }

        .ff-btn-ban {
          background-color: #2b1714;
          color: #fff;
        }
        .ff-btn-ban:hover { background-color: #000000; }

        .ff-btn-unban {
          background-color: #e0f2f1;
          color: #00796b;
          border: 1px solid #b2dfdb;
        }
        .ff-btn-unban:hover { background-color: #00796b; color: #fff; }

        /* EMPTY STATE */
        .ff-empty {
          padding: 80px;
          text-align: center;
          color: #795548;
          font-size: 22px;
          font-weight: 700;
          background: white;
          border-radius: 24px;
          border: 3px dashed #ffca28;
        }
      `}</style>

      {/* HEADER */}
      <div className="ff-header">
        <h1>Quản lý thành viên</h1>
        <Link href="/dashboard/users/create" className="ff-addBtn">
          + Thêm thành viên mới
        </Link>
      </div>

      {/* FILTER BAR */}
      <div className="ff-filters">
        <div className="ff-input-wrap">
          <input
            placeholder="🔍 Tìm kiếm theo Tên, Email, Username, Số điện thoại..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="ff-select-wrap">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">🍔 Tất cả trạng thái</option>
            <option value="active">🟢 Đang hoạt động (Active)</option>
            <option value="inactive">🟡 Tạm dừng (Inactive)</option>
            <option value="banned">🔴 Khóa tài khoản (Banned)</option>
          </select>
        </div>
      </div>

      {/* LIST USERS */}
      <div className="ff-list">
        {paginatedItems.map((u) => {
          const isActive = u.status === 1;
          const isInactive = u.status === 0;
          const isBanned = u.status === 2;

          return (
            <div key={u.id} className="ff-card">
              {/* AVATAR */}
              <div className="ff-avatarWrap">
                <img
                  src={u.avatar || AVATAR_PLACEHOLDER}
                  alt={u.name}
                  className="ff-avatar"
                />
              </div>

              {/* INFO BODY */}
              <div className="ff-info">
                <div className="ff-top">
                  <h3 className="ff-name">{u.name}</h3>

                  <span
                    className={`ff-status ${
                      isActive
                        ? "active"
                        : isInactive
                        ? "inactive"
                        : "banned"
                    }`}
                  >
                    {isActive ? "Active" : isInactive ? "Inactive" : "Banned"}
                  </span>
                </div>

                <div className="ff-meta">
                  <div><b>Username:</b> {u.username}</div>
                  <div><b>Email:</b> {u.email}</div>
                  <div><b>Điện thoại:</b> {u.phone || "—"}</div>
                  <div className="ff-tags">
                    <div><b>Chi nhánh:</b> {u.branches?.length ? u.branches.map((b) => b.name).join(", ") : "—"}</div>
                    <div><b>Vai trò:</b> {u.roles?.length ? u.roles.map((r) => r.name).join(", ") : "—"}</div>
                  </div>
                </div>
              </div>

              {/* ACTIONS PANEL (TRUYỀN CẢ TRƯỜNG U VÀO HÀM) */}
              <div className="ff-actions">
                <Link href={`/dashboard/users/${u.id}/edit`} className="ff-btn-edit">
                  Sửa thông tin
                </Link>

                <button className="ff-btn-delete" onClick={() => handleDelete(u.id)}>
                  Xóa bỏ
                </button>

                {u.status !== 2 ? (
    <button
      className="ff-btn-ban"
      onClick={() => handleUpdateStatus(u, 2)}
    >
      Ban
    </button>
  ) : (
    <button
      className="ff-btn-unban"
      onClick={() => handleUpdateStatus(u, 1)}
    >
      Unban
    </button>
  )}
              </div>
            </div>
          );
        })}

        {!paginatedItems.length && (
          <div className="ff-empty">Không tìm thấy người dùng phù hợp</div>
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <Pagination
          page={page}
          setPage={setPage}
          totalPages={totalPages}
        />
      )}
    </div>
  );
}