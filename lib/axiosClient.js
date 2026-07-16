import axios from "axios";

const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL + "/api",
  withCredentials: true, // 🔥 bắt buộc cho JWT cookie
});

// ======================
// REQUEST
// ======================
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// ======================
// RESPONSE
// ======================
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!error.response) {
      return Promise.reject(error);
    }

    const { status, config } = error;

    // ❌ refresh chính nó → bỏ
    if (config.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }

    // 🔥 chỉ refresh khi token HẾT HẠN (401 từ API protected)
    if (status === 401 && !config._retry) {
      config._retry = true;
      try {
        await axiosClient.post("/auth/refresh");
        return axiosClient(config);
      } catch {
        // không logout ở đây
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
