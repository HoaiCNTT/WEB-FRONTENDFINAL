// -----------------------------------------------
// 🔢 FORMAT TIỀN
// -----------------------------------------------
export const formatPrice = (number) => {
  if (!number) return "0₫";
  return number.toLocaleString("vi-VN") + "₫";
};

// -----------------------------------------------
// 📅 FORMAT NGÀY GIỜ
// -----------------------------------------------
export const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

// -----------------------------------------------
// 🔗 TẠO SLUG (URL thân thiện)
// -----------------------------------------------
export const slugify = (text) => {
  return text
    .toString()
    .normalize("NFD") 
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\- ]/g, "")
    .replace(/\s+/g, "-");
};

// -----------------------------------------------
// 🖼️ XỬ LÝ LINK ẢNH (ưu tiên backend)
// -----------------------------------------------
export const getImageUrl = (path) => {
  if (!path) return "/default.jpg";

  // Nếu path đã là URL đầy đủ
  if (path.startsWith("http")) return path;

  // Lấy base URL backend
  const base =
    process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ||
    "http://localhost:8000";

  return `${base}/${path}`;
};

// -----------------------------------------------
// ✂️ RÚT GỌN CHUỖI
// -----------------------------------------------
export const truncate = (text, max = 80) => {
  if (!text) return "";
  return text.length > max ? text.substring(0, max) + "..." : text;
};

// -----------------------------------------------
// 🔠 VIẾT HOA CHỮ ĐẦU
// -----------------------------------------------
export const capitalize = (text) => {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// -----------------------------------------------
// 🔐 TẠO RANDOM ID
// -----------------------------------------------
export const randomId = (length = 10) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// -----------------------------------------------
// 📧 VALIDATE EMAIL
// -----------------------------------------------
export const validateEmail = (email) => {
  return /\S+@\S+\.\S+/.test(email);
};

// -----------------------------------------------
// 📞 VALIDATE PHONE (VN: 10 số)
// -----------------------------------------------
export const validatePhone = (phone) => {
  return /(0[3|5|7|8|9])+([0-9]{8})\b/.test(phone);
};

// -----------------------------------------------
// 🌐 BUILD FULL URL (Frontend dùng nhiều)
// -----------------------------------------------
export const buildUrl = (path = "") => {
  const base =
    process.env.NEXT_PUBLIC_DOMAIN_URL || 
    "http://localhost:3000";

  return `${base}/${path}`;
};

// -----------------------------------------------
// 🔍 CONVERT OBJECT → QUERY STRING
// -----------------------------------------------
export const toQuery = (params = {}) => {
  return Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== "")
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join("&");
};

// -----------------------------------------------
// 🧹 CLEAN OBJECT (xóa field null/undefined)
// -----------------------------------------------
export const cleanObject = (obj = {}) => {
  const newObj = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== null && obj[key] !== undefined && obj[key] !== "") {
      newObj[key] = obj[key];
    }
  });
  return newObj;
};
// xử lý hàm trả về
export const normalizeList = (res) => {
  if (!res?.data) return [];
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data.data)) return res.data.data;
  return [];
};

