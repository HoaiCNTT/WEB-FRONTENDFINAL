import axiosClient from "../axiosClient";

const orderApi = {
  // ----------------------------------------
  // 🔹 GET ALL ORDERS (kèm items + statusHistory + shipment + payment)
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/orders");
  },

  // ----------------------------------------
  // 🔹 GET ONE ORDER (full relations)
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/orders/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE ORDER
  // ----------------------------------------
  create(data) {
    /*
      data phải match StoreOrderRequest
      ví dụ:
      {
        user_id: ...,
        total_amount: ...,
        address: "...",
        ...
      }
    */
    return axiosClient.post("/orders", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE ORDER
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/orders/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE ORDER
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/orders/${id}`);
  }
};

export default orderApi;
