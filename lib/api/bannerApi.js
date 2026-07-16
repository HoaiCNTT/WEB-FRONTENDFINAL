import axiosClient from "../axiosClient";

const bannerApi = {

  // -----------------------------
  // GET ALL BANNERS
  // -----------------------------
  getAll() {
    return axiosClient.get("/banners?sort=created_at&order=desc");
  },

  // -----------------------------
  // GET ONE BANNER
  // -----------------------------
  get(id) {
    return axiosClient.get(`/banners/${id}`);
  },

  // -----------------------------
  // CREATE BANNER
  // -----------------------------
  create(data) {
    return axiosClient.post("/banners", data);
  },

  // -----------------------------
  // UPDATE BANNER
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/banners/${id}`, data);
  },

  // -----------------------------
  // DELETE BANNER
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/banners/${id}`);
  }
};

export default bannerApi;
