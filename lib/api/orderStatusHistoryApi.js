import axiosClient from "../axiosClient";

const BASE = "/order-status-history";

const orderStatusHistoryApi = {
  // ----------------------------------------
  // 🔹 GET ALL (theo user)
  // ----------------------------------------
  getAll(params = {}) {
    return axiosClient.get(BASE, { params });
  },

  // ----------------------------------------
  // 🔹 GET ONE
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`${BASE}/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE
  // ----------------------------------------
  create(data) {
    return axiosClient.post(BASE, data);
  },

  // ----------------------------------------
  // 🔹 UPDATE
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`${BASE}/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`${BASE}/${id}`);
  },
};

export default orderStatusHistoryApi;
