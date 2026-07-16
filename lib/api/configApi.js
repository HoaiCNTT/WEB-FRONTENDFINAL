import axiosClient from "../axiosClient";

const configApi = {
  // -----------------------------
  // 🔹 GET ALL CONFIGS
  // -----------------------------
  getAll() {
    return axiosClient.get("/configs");
  },

  // -----------------------------
  // 🔹 GET ONE CONFIG
  // -----------------------------
  get(id) {
    return axiosClient.get(`/configs/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE CONFIG
  // -----------------------------
  create(data) {
    /*
      data format:
      {
        key: "...",
        value: "..."
      }
    */
    return axiosClient.post("/configs", data);
  },

  // -----------------------------
  // 🔹 UPDATE CONFIG
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/configs/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE CONFIG
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/configs/${id}`);
  }
};

export default configApi;
