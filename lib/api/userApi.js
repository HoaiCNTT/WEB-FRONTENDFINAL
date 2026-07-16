import axiosClient from "../axiosClient";

const userApi = {
  // ----------------------------------------
  // 🔹 GET ALL USERS (kèm roles & branches)
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/users");
  },
  // ----------------------------------------
  // 🔹 GET ONE USER
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/users/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE USER
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreUserRequest, ví dụ:

      {
        name: "...",
        email: "...",
        password: "...",
        role_ids: [1,2], // optional
        branches: [
          { branch_id: 1, role_id: 2 },
          { branch_id: 2, role_id: 3 }
        ] // optional
      }
    */
    return axiosClient.post("/users", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE USER
  // ----------------------------------------
  update(id, data) {
    /*
      data giống create, có thể gồm password, role_ids, branches
    */
    return axiosClient.post(`/users/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE USER
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/users/${id}`);
  },
   updateStatus(id, status) {
    return axiosClient.patch(`/users/${id}/status`, {
      status,
    });
  },
};

export default userApi;
