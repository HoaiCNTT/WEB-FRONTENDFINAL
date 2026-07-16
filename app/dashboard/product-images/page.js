"use client";

import { useEffect, useState } from "react";
import productImageApi from "@/lib/api/productImageApi";
import productApi from "@/lib/api/productApi";
import Pagination from "@/components/Pagination";

export default function ProductImagesPage() {
  const [images, setImages] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editProductHasMain, setEditProductHasMain] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  /* ===== CREATE STATE ===== */
  const [isCreating, setIsCreating] = useState(false);
  const [newImageData, setNewImageData] = useState({
    product_id: "",
    images: [],
    is_main: false,
  });
  const [productHasMain, setProductHasMain] = useState(false);

  /* ===== EDIT STATE ===== */
  const [isEditing, setIsEditing] = useState(false);
  const [editingImage, setEditingImage] = useState(null);
  const [editData, setEditData] = useState({
    image: null,
    is_main: false,
    preview: "",
  });

  /* ================= FETCH DATA ================= */

  const fetchImages = async () => {
    setLoading(true);
    try {
      const res = await productImageApi.getAll(`?page=${page}`);
      setImages(res.data.data || []);
      setTotalPages(res.data.last_page || 1);
    } catch (err) {
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await productApi.getAll();
      const baseList = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setProducts(baseList);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchImages();
  }, [page]);

  useEffect(() => {
    fetchProducts();
  }, []);

  /* ================= CREATE ACTION ================= */

  const handleProductChange = (productId) => {
    const hasMain = images.some(
      (img) => img.product_id == productId && img.is_main
    );

    setProductHasMain(hasMain);

    setNewImageData({
      ...newImageData,
      product_id: productId,
      is_main: hasMain ? false : newImageData.is_main,
    });
  };

  const handleCreateImage = async () => {
    if (!newImageData.product_id || newImageData.images.length === 0) {
      alert("Vui lòng chọn sản phẩm và ảnh");
      return;
    }

    try {
      for (let i = 0; i < newImageData.images.length; i++) {
        const formData = new FormData();
        formData.append("product_id", newImageData.product_id);
        formData.append("image", newImageData.images[i]);
        formData.append("is_main", newImageData.is_main ? 1 : 0);

        await productImageApi.create(formData);
      }

      await fetchImages();
      setIsCreating(false);

      setNewImageData({
        product_id: "",
        images: [],
        is_main: false,
      });
    } catch (err) {
      alert("Tạo ảnh thất bại");
    }
  };

  /* ================= EDIT ACTION ================= */

  const handleEditImage = (img) => {
    const productHasOtherMain = images.some(
      (i) => i.product_id === img.product_id && i.is_main && i.id !== img.id
    );
    setEditProductHasMain(productHasOtherMain);
    setEditingImage(img);
    setEditData({
      image: null,
      is_main: img.is_main,
      preview: img.url,
    });
    setIsEditing(true);
  };

  const handleUpdateImage = async () => {
    if (!editingImage) return;
    if (editData.is_main && editProductHasMain) {
      alert("Sản phẩm này đã có ảnh chính. Không thể đánh dấu ảnh này làm ảnh chính.");
      return;
    }

    try {
      const formData = new FormData();

      if (editData.image) {
        formData.append("image", editData.image);
      }

      formData.append("is_main", editData.is_main ? 1 : 0);
      formData.append("_method", "PUT");

      await productImageApi.update(editingImage.id, formData);

      await fetchImages();
      setIsEditing(false);
      setEditingImage(null);
    } catch (err) {
      alert("Cập nhật ảnh thất bại");
    }
  };

  /* ================= DELETE ACTION ================= */

  const handleDeleteImage = async (id) => {
    if (!confirm("Xóa ảnh này?")) return;

    try {
      await productImageApi.delete(id);
      setImages(images.filter((img) => img.id !== id));
    } catch (err) {
      alert("Xóa thất bại");
    }
  };

  /* ================= RENDER ================= */

  if (loading) return <div className="loading-container"><p className="loading-pulse">Đang tải thư viện ảnh...</p></div>;

  return (
    <div className="product-images-page">
      <header className="page-header">
        <h1>Thư viện Hình ảnh Sản phẩm</h1>
        <button className="btn primary" onClick={() => setIsCreating(true)}>
          + Thêm ảnh mới
        </button>
      </header>

      {/* ===== CREATE FORM MODAL ===== */}
      {isCreating && (
        <div className="modal-overlay">
          <div className="modal-form-box">
            <h2>Thêm hình ảnh mới</h2>

            <label className="form-label">Sản phẩm đích</label>
            <select
              className="form-select"
              value={newImageData.product_id}
              onChange={(e) => handleProductChange(e.target.value)}
            >
              <option value="">-- Chọn sản phẩm cần thêm ảnh --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} - {p.name}
                </option>
              ))}
            </select>

            <label className="form-label">Tập tin hình ảnh</label>
            <input
              type="file"
              className="form-input-file"
              multiple
              accept="image/*"
              onChange={(e) =>
                setNewImageData({
                  ...newImageData,
                  images: Array.from(e.target.files),
                })
              }
            />

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={newImageData.is_main}
                disabled={productHasMain}
                onChange={(e) =>
                  setNewImageData({
                    ...newImageData,
                    is_main: e.target.checked,
                  })
                }
              />
              <span>Đặt làm ảnh đại diện chính (Main Image)</span>
            </label>

            {productHasMain && (
              <p className="hint-text">⚠️ Sản phẩm được chọn hiện tại đã có ảnh chính.</p>
            )}

            <div className="form-actions">
              <button className="btn success" onClick={handleCreateImage}>Tạo mới</button>
              <button className="btn ghost" onClick={() => setIsCreating(false)}>Hủy bỏ</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT FORM MODAL ===== */}
      {isEditing && (
        <div className="modal-overlay">
          <div className="modal-form-box">
            <h2>Chỉnh sửa cấu trúc ảnh</h2>

            <div className="edit-image-preview">
              {editData.preview && <img src={editData.preview} alt="Preview" />}
            </div>

            <label className="form-label">Thay đổi tập tin nguồn</label>
            <input
              type="file"
              className="form-input-file"
              accept="image/*"
              onChange={(e) => {
                if(e.target.files[0]) {
                  setEditData({
                    ...editData,
                    image: e.target.files[0],
                    preview: URL.createObjectURL(e.target.files[0]),
                  });
                }
              }}
            />

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={editData.is_main}
                disabled={editProductHasMain && !editingImage.is_main}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    is_main: e.target.checked,
                  })
                }
              />
              <span>Ảnh hiển thị chính</span>
            </label>

            <div className="form-actions">
              <button className="btn success" onClick={handleUpdateImage}>Cập nhật</button>
              <button className="btn ghost" onClick={() => setIsEditing(false)}>Hủy</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== IMAGES GRID LIST ===== */}
      <div className="images-grid">
        {images.map((img) => (
          <div key={img.id} className={`image-card ${img.is_main ? 'is-main-card' : ''}`}>
            <div className="image-wrapper">
              {img.url && <img src={img.url} alt="Product Spec" />}
              {img.is_main && <span className="badge-main">MAIN IMAGE</span>}
            </div>

            <div className="image-info">
              {/* Thêm Thuộc tính title để di chuột vào xem đầy đủ tên */}
              <h3 className="product-name" title={img.product_name || `Product #${img.product_id}`}>
                {img.product_name || `Sản phẩm #${img.product_id}`}
              </h3>
              
              <div className="info-meta-rows">
                <p><span>ID Ảnh:</span> <b>#{img.id}</b></p>
                <p><span>ID Món ăn:</span> <b>#{img.product_id}</b></p>
                <div className="timestamps">
                  🗓️ {new Date(img.created_at).toLocaleDateString('vi-VN')}
                </div>
              </div>

              <div className="image-actions">
                <button className="btn-action edit" onClick={() => handleEditImage(img)}>Sửa</button>
                <button className="btn-action delete" onClick={() => handleDeleteImage(img.id)}>Xóa</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ===== PAGINATION ===== */}
      {images.length > 0 && (
        <div className="pagination-wrapper">
          <Pagination page={page} setPage={setPage} totalPages={totalPages} />
        </div>
      )}

      {/* ==========================================================
         INTERNAL CSS STYLES (ĐỒNG BỘ DASHBOARD & SỬA LỖI TRÀN CHỮ CHUẨN)
         ========================================================== */}
      <style jsx global>{`
        .product-images-page {
          padding: 30px;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          max-width: 1400px;
          margin: 0 auto;
          background-color: #fcfcfc;
          color: #1e293b;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #f1f5f9;
          padding-bottom: 15px;
        }

        .page-header h1 {
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.75px;
          margin: 0;
        }

        /* --- CẤU TRÚC LƯỚI ẢNH CHỐNG CO DÃN CARD MẪU --- */
        .images-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 24px;
          margin-bottom: 35px;
        }

        .image-card {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          height: 380px; /* Khóa cứng chiều cao tổng thể của toàn bộ card */
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .image-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 20px -5px rgba(0, 0, 0, 0.08);
          border-color: #fbd38d;
        }

        .image-card.is-main-card {
          border: 2px solid #f59e0b;
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.15);
        }

        .image-wrapper {
          position: relative;
          width: 100%;
          height: 180px; /* Khóa cứng chiều cao khung ảnh */
          background: #f8fafc;
          border-bottom: 1px solid #f1f5f9;
          flex-shrink: 0;
        }

        .image-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .badge-main {
          position: absolute;
          top: 10px;
          left: 10px;
          background: #f59e0b;
          color: white;
          padding: 4px 10px;
          font-size: 10px;
          font-weight: 800;
          border-radius: 30px;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        /* --- PHẦN CHI TIẾT THÔNG TIN & XỬ LÝ DẤU BA CHẤM SỬA TRÀN CHỮ --- */
        .image-info {
          padding: 16px;
          display: flex;
          flex-direction: column;
          flex: 1; /* Tự động chiếm trọn không gian còn lại một cách đồng đều */
          justify-content: space-between;
          min-width: 0; /* Quan trọng để kích hoạt cơ chế text-overflow trong flex */
        }

        .product-name {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 10px 0;
          line-height: 1.4;
          
          /* CRITICAL FIX: Cắt chữ khi tên sản phẩm quá dài */
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          width: 100%;
        }

        .info-meta-rows {
          font-size: 13px;
          color: #64748b;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .info-meta-rows p {
          margin: 0;
          display: flex;
          justify-content: space-between;
        }

        .info-meta-rows span { color: #94a3b8; }
        .info-meta-rows b { color: #334155; }

        .timestamps {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 6px;
          border-top: 1px dashed #f1f5f9;
          padding-top: 6px;
        }

        /* --- HÀNH ĐỘNG TRONG CARD --- */
        .image-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 14px;
        }

        .btn-action {
          padding: 8px;
          font-size: 12px;
          font-weight: 600;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          text-align: center;
          transition: all 0.2s;
        }

        .btn-action.edit { background: #f1f5f9; color: #475569; }
        .btn-action.edit:hover { background: #e2e8f0; color: #0f172a; }

        .btn-action.delete { background: #fff1f2; color: #e11d48; }
        .btn-action.delete:hover { background: #e11d48; color: white; }

        /* --- PHẦN POPUP MODAL TẠO & SỬA --- */
        .modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999;
        }

        .modal-form-box {
          background: #ffffff;
          padding: 30px;
          border-radius: 20px;
          width: 100%;
          max-width: 480px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
          border: 1px solid #e2e8f0;
        }

        .modal-form-box h2 {
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 20px 0;
        }

        .form-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          margin-bottom: 6px;
          text-transform: uppercase;
        }

        .form-select, .form-input-file {
          width: 100%;
          padding: 10px 14px;
          border: 2px solid #f1f5f9;
          border-radius: 10px;
          font-size: 14px;
          background: #f8fafc;
          margin-bottom: 16px;
          box-sizing: border-box;
        }

        .form-select:focus {
          border-color: #f59e0b;
          outline: none;
        }

        .checkbox-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: #334155;
          cursor: pointer;
          margin-bottom: 15px;
        }

        .checkbox-row input {
          accent-color: #ea580c;
          width: 16px;
          height: 16px;
        }

        .hint-text { font-size: 12px; color: #ea580c; background: #fff7ed; padding: 6px 12px; border-radius: 6px; margin: 0 0 15px 0; }
        
        .edit-image-preview {
          width: 100%;
          height: 160px;
          border-radius: 12px;
          overflow: hidden;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          margin-bottom: 15px;
        }

        .edit-image-preview img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 10px;
        }

        /* --- NÚT HỆ THỐNG GIAO DIỆN --- */
        .btn {
          padding: 10px 20px;
          font-size: 14px;
          font-weight: 600;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .btn.primary { background: #1e293b; color: #fff; }
        .btn.primary:hover { background: #f59e0b; }
        .btn.success { background: #10b981; color: white; }
        .btn.success:hover { background: #059669; }
        .btn.ghost { background: #ffffff; color: #475569; border: 1px solid #e2e8f0; }
        .btn.ghost:hover { background: #f1f5f9; }

        .pagination-wrapper {
          display: flex;
          justify-content: center;
          margin-top: 20px;
        }

        .loading-container { text-align: center; padding: 100px 0; }
        .loading-pulse { color: #f59e0b; font-size: 16px; font-weight: 700; animation: pulse 1.5s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
      `}</style>
    </div>
  );
}