import axiosClient from "../axiosClient";

const voucherApi = {
  // ----------------------------------------
  // 🔹 GET ALL VOUCHERS
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/vouchers");
  },

  // ----------------------------------------
  // 🔹 GET ONE VOUCHER
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/vouchers/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE VOUCHER (có thể kèm products)
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreVoucherRequest, ví dụ:

      {
        code: "...",
        discount: 20,
        start_date: "...",
        end_date: "...",
        products: [1,2,3]  // tùy chọn, backend sẽ sync()
      }
    */
    return axiosClient.post("/vouchers", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE VOUCHER (có thể kèm products)
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/vouchers/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE VOUCHER
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/vouchers/${id}`);
  }
};

export default voucherApi;
