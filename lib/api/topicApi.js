import axiosClient from "../axiosClient";

const topicApi = {
  // ----------------------------------------
  // 🔹 GET ALL TOPICS (kèm posts)
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/topics");
  },

  // ----------------------------------------
  // 🔹 GET ONE TOPIC
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/topics/${id}`);
  },

  // ----------------------------------------
  // 🔹 CREATE TOPIC
  // ----------------------------------------
  create(data) {
    /*
      data cần match StoreTopicRequest:

      {
        name: "...",
        description: "..." // nếu có
      }
    */
    return axiosClient.post("/topics", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE TOPIC
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/topics/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE TOPIC
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/topics/${id}`);
  }
};

export default topicApi;
