import axiosClient from "../axiosClient";

const productApi = {
  // 🔹 GET ALL PRODUCTS
  getAll(params = {}) {
    return axiosClient.get('/products', { params });
  },

  // 🔹 GET RANDOM PRODUCTS
  getRandom: (limit = 3) => {
    let url = `/products/random?limit=${limit}`;
    return axiosClient.get(url)
      .then(res => res.data?.data || [])
      .catch(() => []);
  },
  getImages(id) {
    return axiosClient.get(`/products/${id}/images`);
  },

  // 🔹 GET ONE PRODUCT
  get(id) {
    return axiosClient.get(`/products/${id}`)
      .then(res => res.data?.data || null)
      .catch(() => null);
  },

  // 🔹 CREATE PRODUCT
  create(data) {
    return axiosClient.post("/products", data);
  },

  // 🔹 UPDATE PRODUCT
  update(id, data) {
    return axiosClient.put(`/products/${id}`, data);
  },

  // 🔹 DELETE PRODUCT
  delete(id) {
    return axiosClient.delete(`/products/${id}`);
  }
};

export default productApi;
