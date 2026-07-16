import axiosClient from "../axiosClient";

const paymentApi = {
  // ----------------------------------------
  // 🔹 GET ALL PAYMENTS
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/payments");
  },

  // ----------------------------------------
  // 🔹 GET ONE PAYMENT
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/payments/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE PAYMENT
  // ----------------------------------------
  create(data) {
    /*
      data phải match StorePaymentRequest
      ví dụ:
      {
        order_id: ...,
        method: "cash | momo | banking | ...",
        amount: ...,
        status: ...
      }
    */
    return axiosClient.post("/payments", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE PAYMENT
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/payments/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE PAYMENT
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/payments/${id}`);
  }
};

export default paymentApi;
