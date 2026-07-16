import axiosClient from "../axiosClient";

const sizeApi = {
  // ----------------------------------------
  // 🔹 GET ALL SIZES
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/sizes");
  },

  // ----------------------------------------
  // 🔹 GET ONE SIZE
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/sizes/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE SIZE
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreSizeRequest:

      {
        name: "...",
        value: "..." // nếu có
      }
    */
    return axiosClient.post("/sizes", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE SIZE
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/sizes/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE SIZE
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/sizes/${id}`);
  }
};

export default sizeApi;
