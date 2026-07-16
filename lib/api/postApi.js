import axiosClient from "../axiosClient";

const postApi = {
  // ----------------------------------------
  // 🔹 GET ALL POSTS (kèm topic)
  // ----------------------------------------
  getAll() {
    return axiosClient.get("/posts");
  },

  // ----------------------------------------
  // 🔹 GET ONE POST (kèm topic)
  // ----------------------------------------
  get(id) {
    return axiosClient.get(`/posts/${id}`);
  },
  getBySlug(slug) {
    return axiosClient.get(`/posts/slug/${slug}`);
  },

  // ----------------------------------------
  // 🔹 CREATE POST
  // ----------------------------------------
  create(data) {
    /*
      data phải match StorePostRequest
      ví dụ:
      {
        title: "...",
        content: "...",
        topic_id: 1,
        thumbnail: "...",
        ...
      }
    */
    return axiosClient.post("/posts", data);
  },

  // ----------------------------------------
  // 🔹 UPDATE POST
  // ----------------------------------------
  update(id, data) {
    return axiosClient.put(`/posts/${id}`, data);
  },

  // ----------------------------------------
  // 🔹 DELETE POST
  // ----------------------------------------
  delete(id) {
    return axiosClient.delete(`/posts/${id}`);
  }
};

export default postApi;
