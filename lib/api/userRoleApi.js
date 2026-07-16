import axiosClient from "../axiosClient";

const userRoleApi = {
  // ----------------------------------------
  // 🔹 GET ALL USER ROLES (kèm user & role)
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/user-roles");
  },

  // ----------------------------------------
  // 🔹 GET ONE USER ROLE
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/user-roles/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE USER ROLE
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreUserRoleRequest, ví dụ:

      {
        user_id: 1,
        role_id: 2
      }
    */
    return axiosClient.post("/user-roles", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE USER ROLE
  // ----------------------------------------
  update(id, data) {
    /*
      data giống create, gồm user_id và role_id
    */
    return axiosClient.put(`/user-roles/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE USER ROLE
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/user-roles/${id}`);
  }
};

export default userRoleApi;
