import axios from "axios";

const publicClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL+"/api",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

publicClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject(error);
  }
);

export default publicClient;
