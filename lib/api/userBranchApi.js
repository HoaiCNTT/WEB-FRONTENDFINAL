import axiosClient from "../axiosClient";

const userBranchApi = {
  // ----------------------------------------
  // 🔹 GET ALL USER BRANCHES (kèm user, branch, role)
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/user-branches");
  },

  // ----------------------------------------
  // 🔹 GET ONE USER BRANCH
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/user-branches/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE USER BRANCH
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreUserBranchRequest:

      {
        user_id: 1,
        branch_id: 2,
        role_id: 3,
        ...
      }
    */
    return axiosClient.post("/user-branches", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE USER BRANCH
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/user-branches/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE USER BRANCH
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/user-branches/${id}`);
  }
};

export default userBranchApi;
