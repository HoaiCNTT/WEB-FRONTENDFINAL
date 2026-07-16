import axiosClient from "../axiosClient";

const productStoreApi = {
  // -----------------------------
  // 🔹 GET ALL PRODUCT STORES
  // -----------------------------
  getAll(params = "") {
  return axiosClient.get("/product-stores" + params);
  },  

  // -----------------------------
  // 🔹 GET ONE PRODUCT STORE
  // -----------------------------
  get(id) {
    return axiosClient.get(`/product-stores/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE PRODUCT STORE
  // -----------------------------
  create(data) {
    /*
      data phải match StoreProductStoreRequest
      ví dụ:

      {
        product_id: 1,
        store_id: 2,
        stock: 50
      }
    */
    return axiosClient.post("/product-stores", data);
  },
  bulkCreate(data) {
  /*
    data = [
      {
        product_id: 1,
        branch_id: 2,
        price: 15000,
        stock: 10,
        status: 1
      },
      ...
    ]
  */
  return axiosClient.post("/product-stores/bulk", data);
},
  

  // -----------------------------
  // 🔹 UPDATE PRODUCT STORE
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/product-stores/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE PRODUCT STORE
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/product-stores/${id}`);
  }
};

export default productStoreApi;
