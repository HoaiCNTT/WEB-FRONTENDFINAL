import axiosClient from "../axiosClient";

const cartApi = {
  // 📋 Lấy tất cả carts
  getAll: () => {
    return axiosClient.get("/carts");
  },

  // 🔍 Lấy cart theo id
  getById: (id) => {
    return axiosClient.get(`/carts/${id}`);
  },

  // ➕ Tạo cart (hiếm dùng)
  create: (data) => {
    return axiosClient.post("/carts", data);
  },

  // ✏️ Update cart
  update: (id, data) => {
    return axiosClient.put(`/carts/${id}`, data);
  },

  // 🗑️ Xóa cart
  delete: (id) => {
    return axiosClient.delete(`/carts/${id}`);
  },
};

export default cartApi;
