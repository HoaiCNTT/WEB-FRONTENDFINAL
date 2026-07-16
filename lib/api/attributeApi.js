// lib/api/attributes.js
import axiosClient from "../axiosClient";
import { cleanObject } from "../utils";

const BASE = "/attributes";

const AttributeAPI = {
  // --------------------------------------------------
  // 📌 LẤY DANH SÁCH ATTRIBUTE
  // --------------------------------------------------
  getAll() {
    return axiosClient.get(BASE);
  },

  // --------------------------------------------------
  // 📌 TẠO ATTRIBUTE MỚI
  // --------------------------------------------------
  create(data) {
    return axiosClient.post(BASE, cleanObject(data));
  },

  // --------------------------------------------------
  // 📌 LẤY 1 ATTRIBUTE THEO ID
  // --------------------------------------------------
  getById(id) {
    return axiosClient.get(`${BASE}/${id}`);
  },

  // --------------------------------------------------
  // 📌 CẬP NHẬT ATTRIBUTE
  // --------------------------------------------------
  update(id, data) {
    return axiosClient.put(`${BASE}/${id}`, cleanObject(data));
  },

  // --------------------------------------------------
  // 📌 XOÁ ATTRIBUTE
  // --------------------------------------------------
  delete(id) {
    return axiosClient.delete(`${BASE}/${id}`);
  },
};

export default AttributeAPI;
