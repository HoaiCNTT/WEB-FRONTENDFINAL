import axiosClient from "../axiosClient";

const menuApi = {
  // -----------------------------
  // 🔹 GET ALL MENUS (kèm children)
  // -----------------------------
  getAll() {
    return axiosClient.get("/menus");
  },

  // -----------------------------
  // 🔹 GET ONE MENU (kèm children)
  // -----------------------------
  get(id) {
    return axiosClient.get(`/menus/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE MENU
  // -----------------------------
  create(data) {
    /*
      data phải match StoreMenuRequest
      ví dụ:
      {
        name: "...",
        parent_id: null | number,
        order: 1,
        ...
      }
    */
    return axiosClient.post("/menus", data);
  },

  // -----------------------------
  // 🔹 UPDATE MENU
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/menus/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE MENU
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/menus/${id}`);
  }
};

export default menuApi;
