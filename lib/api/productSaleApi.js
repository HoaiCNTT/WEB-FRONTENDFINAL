import axiosClient from "../axiosClient";

const productSaleApi = {
  // GET ALL
  getAll() {
    return axiosClient.get("/product-sales");
  },

  // GET ONE
  get(id) {
    return axiosClient.get(`/product-sales/${id}`);
  },

  // CREATE
  create(data) {
    /*
      data ví dụ:
      {
        product_id: 1,
        sale_percent: 20,
        sale_price: null,
        start_date: "2025-01-01",
        end_date: "2025-01-10",
        active: true
      }
    */
    return axiosClient.post("/product-sales", data);
  },

  // UPDATE
  update(id, data) {
    return axiosClient.put(`/product-sales/${id}`, data);
  },

  // DELETE
  delete(id) {
    return axiosClient.delete(`/product-sales/${id}`);
  }
};

export default productSaleApi;
