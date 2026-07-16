import axiosClient from "../axiosClient";

const categoryApi = {

  // -----------------------------
  // 🔹 GET ALL CATEGORIES (có children)
  // -----------------------------
  getAll() {
    return axiosClient.get("/categories");
  },

  // -----------------------------
  // 🔹 GET ONE CATEGORY (load children + parent)
  // -----------------------------
  get(id) {
    return axiosClient.get(`/categories/${id}`);
  },
  getProducts(id) {
    return axiosClient.get(`/categories/${id}/products`);
  },

  // -----------------------------
  // 🔹 CREATE CATEGORY
  // -----------------------------
  create(data) {
    return axiosClient.post("/categories", data);
  },

  // -----------------------------
  // 🔹 UPDATE CATEGORY
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/categories/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE CATEGORY
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/categories/${id}`);
  }
};

export default categoryApi;
