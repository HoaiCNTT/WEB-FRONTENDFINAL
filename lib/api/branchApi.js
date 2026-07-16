import axiosClient from "../axiosClient";

const branchApi = {

  // -----------------------------
  // GET ALL BRANCHES
  // -----------------------------
  getAll() {
    return axiosClient.get("/branches");
  },

  // -----------------------------
  // GET ONE BRANCH (with users)
  // -----------------------------
  get(id) {
    return axiosClient.get(`/branches/${id}`);
  },

  // -----------------------------
  // CREATE BRANCH
  // -----------------------------
  create(data) {
    return axiosClient.post("/branches", data);
  },

  // -----------------------------
  // UPDATE BRANCH
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/branches/${id}`, data);
  },

  // -----------------------------
  // DELETE BRANCH
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/branches/${id}`);
  }
};

export default branchApi;
