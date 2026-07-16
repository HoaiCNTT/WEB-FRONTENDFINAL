import axiosClient from "../axiosClient";

const toppingApi = {
  // ----------------------------------------
  // 🔹 GET ALL TOPPINGS
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/toppings");
  },

  // ----------------------------------------
  // 🔹 GET ONE TOPPING
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/toppings/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE TOPPING
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreToppingRequest:

      {
        name: "...",
        price: 10000 // nếu có giá
      }
    */
    return axiosClient.post("/toppings", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE TOPPING
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/toppings/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE TOPPING
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/toppings/${id}`);
  }
};

export default toppingApi;
