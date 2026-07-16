import axiosClient from "../axiosClient";

const contactApi = {
  reply(id, data) {
    return axiosClient.post(`/contacts/${id}/reply`, data);
  },
  // -----------------------------
  // 🔹 GET ALL CONTACTS
  // -----------------------------
  getAll() {
    return axiosClient.get("/contacts");
  },

  // -----------------------------
  // 🔹 GET ONE CONTACT
  // -----------------------------
  get(id) {
    return axiosClient.get(`/contacts/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE CONTACT
  // -----------------------------
  create(data) {
    /*
      data format:
      {
        name: "...",
        email: "...",
        phone: "...",
        message: "...",
        ... (tùy trong StoreContactRequest)
      }
    */
    return axiosClient.post("/contacts", data);
  },

  // -----------------------------
  // 🔹 UPDATE CONTACT
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/contacts/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE CONTACT
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/contacts/${id}`);
  }
};

export default contactApi;
