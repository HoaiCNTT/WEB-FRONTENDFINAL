import axiosClient from "../axiosClient";

const shipmentApi = {
  // ----------------------------------------
  // 🔹 GET ALL SHIPMENTS
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/shipments");
  },

  // ----------------------------------------
  // 🔹 GET ONE SHIPMENT
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/shipments/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE SHIPMENT
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreShipmentRequest:

      {
        order_id: 1,
        address: "...",
        status: "...",
        shipped_at: "YYYY-MM-DD HH:mm:ss"
      }
    */
    return axiosClient.post("/shipments", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE SHIPMENT
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/shipments/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE SHIPMENT
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/shipments/${id}`);
  }
};

export default shipmentApi;
