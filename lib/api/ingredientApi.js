import axiosClient from "../axiosClient";

const ingredientApi = {
  // -----------------------------
  // 🔹 GET ALL INGREDIENTS
  // -----------------------------
  getAll() {
    return axiosClient.get("/ingredients");
  },

  // -----------------------------
  // 🔹 GET ONE INGREDIENT
  // -----------------------------
  get(id) {
    return axiosClient.get(`/ingredients/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE INGREDIENT
  // -----------------------------
  create(data) {
    /*
      data format:
      {
        name: "...",
        unit: "...",
        price: 1000,
        ... tùy StoreIngredientRequest
      }
    */
    return axiosClient.post("/ingredients", data);
  },

  // -----------------------------
  // 🔹 UPDATE INGREDIENT
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/ingredients/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE INGREDIENT
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/ingredients/${id}`);
  }
};

export default ingredientApi;
