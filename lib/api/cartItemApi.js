import axiosClient from "../axiosClient";

const cartItemApi = {
  // 📋 Lấy danh sách item theo cart
  getByCart: (cartId) => {
    return axiosClient.get("/cart-items", {
      params: { cart_id: cartId },
    });
  },

  // 🔍 Lấy cart item theo id
  getById: (id) => {
    return axiosClient.get(`/cart-items/${id}`);
  },

  // ➕ Tạo cart item
  create: (data) => {
    return axiosClient.post("/cart-items", data);
  },

  // ✏️ Update cart item
  update: (id, data) => {
    return axiosClient.put(`/cart-items/${id}`, data);
  },

  // 🗑️ Xóa cart item
  delete: (id) => {
    return axiosClient.delete(`/cart-items/${id}`);
  },
};

export default cartItemApi;
