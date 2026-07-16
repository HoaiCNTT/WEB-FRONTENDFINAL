import axiosClient from "../axiosClient";

const comboApi = {
  // -----------------------------
  // 🔹 GET ALL COMBOS
  // -----------------------------
  getAll() {
    return axiosClient.get("/combos");
  },

  // -----------------------------
  // 🔹 GET ONE COMBO
  // -----------------------------
  get(id) {
    return axiosClient.get(`/combos/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE COMBO (có products)
  // -----------------------------
  create(data) {
    /*
      data format phải như:
      {
        name: "...",
        price: 100000,
        products: [1, 2, 3]   <= backend sync()
      }
    */
    return axiosClient.post("/combos", data);
  },

  // -----------------------------
  // 🔹 UPDATE COMBO (có products)
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/combos/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE COMBO
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/combos/${id}`);
  }
};

export default comboApi;
