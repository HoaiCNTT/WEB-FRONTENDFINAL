import axiosClient from "../axiosClient";

const productImageApi = {
  // ----------------------------------------
  // 🔹 GET ALL PRODUCT IMAGES (kèm product)
  // ----------------------------------------
  getAll(params = "") {
  return axiosClient.get("/product-images" + params);
}
,

  // ----------------------------------------
  // 🔹 GET ONE PRODUCT IMAGE
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/product-images/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE PRODUCT IMAGE
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreProductImageRequest:

      {
        product_id: 1,
        url: "...",
        alt: "..."
      }
    */
    return axiosClient.post("/product-images", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE PRODUCT IMAGE
  // ----------------------------------------
  update(id, data) {
    return axiosClient.post(`/product-images/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE PRODUCT IMAGE
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/product-images/${id}`);
  }
};

export default productImageApi;
