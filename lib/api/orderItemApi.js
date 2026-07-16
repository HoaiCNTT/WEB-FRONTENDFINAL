import axiosClient from "../axiosClient";

const orderItemApi = {
  // ----------------------------------------
  // 🔹 GET ALL ORDER ITEMS
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/order-items");
  },

  // ----------------------------------------
  // 🔹 GET ONE ORDER ITEM
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/order-items/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE ORDER ITEM
  // ----------------------------------------
  create(data) {
    /*
      data phải match StoreOrderItemRequest
      ví dụ:
      {
        order_id: ...,
        product_id: ...,
        quantity: ...,
        price: ...
      }
    */
    return axiosClient.post("/order-items", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE ORDER ITEM
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/order-items/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE ORDER ITEM
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/order-items/${id}`);
  }
};

export default orderItemApi;
