import axiosClient from "../axiosClient";

const settingApi = {
  getAll() {
    return axiosClient.get("/settings");
  },

  update(id, data) {
    return axiosClient.put(`/settings/${id}`, data);
  }
};

export default settingApi;
