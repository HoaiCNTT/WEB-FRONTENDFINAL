import axiosClient from "../axiosClient";

const mediaApi = {
  // -----------------------------
  // 🔹 GET ALL MEDIA
  // -----------------------------
  getAll() {
    return axiosClient.get("/media");
  },

  // -----------------------------
  // 🔹 GET ONE MEDIA ITEM
  // -----------------------------
  get(id) {
    return axiosClient.get(`/media/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE MEDIA
  // -----------------------------
  create(data) {
    /*
      data phải match StoreMediaRequest
      ví dụ:
      {
        url: "...",
        type: "image | video | ...",
        alt: "...",
        ...
      }
    */
    return axiosClient.post("/media", data);
  },

  // -----------------------------
  // 🔹 UPDATE MEDIA
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/media/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE MEDIA
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/media/${id}`);
  }
};

export default mediaApi;
