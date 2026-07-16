import axiosClient from "../axiosClient";

const feedbackApi = {
  // -----------------------------
  // 🔹 GET ALL FEEDBACKS
  // -----------------------------
  getAll() {
    return axiosClient.get("/feedbacks");
  },

  // -----------------------------
  // 🔹 GET ONE FEEDBACK
  // -----------------------------
  get(id) {
    return axiosClient.get(`/feedbacks/${id}`);
  },

  // -----------------------------
  // 🔹 CREATE FEEDBACK
  // -----------------------------
  create(data) {
    /*
      data format:
      {
        user_id: 1,
        content: "...",
        rating: 5,
        ...
        (tùy StoreFeedbackRequest cho phép)
      }
    */
    return axiosClient.post("/feedbacks", data);
  },

  // -----------------------------
  // 🔹 UPDATE FEEDBACK
  // -----------------------------
  update(id, data) {
    return axiosClient.put(`/feedbacks/${id}`, data);
  },

  // -----------------------------
  // 🔹 DELETE FEEDBACK
  // -----------------------------
  delete(id) {
    return axiosClient.delete(`/feedbacks/${id}`);
  }
};

export default feedbackApi;
