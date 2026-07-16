import axiosClient from "../axiosClient";

const promotionApi = {
  // -----------------------------
  // 🔹 GET ALL PROMOTIONS
  // -----------------------------
  getAll() {
    return axiosClient.get("/promotions");
  },

  // -----------------------------
  // 🔹 GET ONE PROMOTION
  // -----------------------------
  get(id) {
    return axiosClient.get(`/promotions/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE PROMOTION
  // -----------------------------
  create(data) {
    /*
      data theo StorePromotionRequest + danh sách product IDs
      ví dụ:

      {
        title: "...",
        description: "...",
        discount: 20,
        start_date: "2025-01-10",
        end_date: "2025-01-20",
        products: [1, 2, 3]   // optional
      }
    */
    return axiosClient.post("/promotions", data);
  },

  // -----------------------------
  // 🔹 UPDATE PROMOTION
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/promotions/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE PROMOTION
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/promotions/${id}`);
  }
};

export default promotionApi;
