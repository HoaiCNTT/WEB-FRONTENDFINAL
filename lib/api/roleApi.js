import axiosClient from "../axiosClient";

const roleApi = {
  // -----------------------------
  // 🔹 GET ALL ROLES
  // -----------------------------
  getAll() {
    return axiosClient.get("/roles");
  },

  // -----------------------------
  // 🔹 GET ONE ROLE
  // -----------------------------
  get(id) {
    return axiosClient.get(`/roles/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE ROLE
  // -----------------------------
  create(data) {
    /*
      data theo StoreRoleRequest, ví dụ:

      {
        name: "Admin",
        description: "Full permissions"
      }
    */
    return axiosClient.post("/roles", data);
  },

  // -----------------------------
  // 🔹 UPDATE ROLE
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/roles/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE ROLE
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/roles/${id}`);
  }
};

export default roleApi;
