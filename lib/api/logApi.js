import axiosClient from "../axiosClient";

const logApi = {
  // -----------------------------
  // 🔹 GET ALL LOGS
  // -----------------------------
  getAll() {
    return axiosClient.get("/logs");
  },

  // -----------------------------
  // 🔹 GET ONE LOG
  // -----------------------------
  get(id) {
    return axiosClient.get(`/logs/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE LOG
  // -----------------------------
  create(data) {
    /*
      data format phụ thuộc StoreLogRequest:
      {
        type: "...",
        message: "...",
        user_id: 1,
        ...
      }
    */
    return axiosClient.post("/logs", data);
  },

  // -----------------------------
  // 🔹 UPDATE LOG
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/logs/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE LOG
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/logs/${id}`);
  }
};

export default logApi;
