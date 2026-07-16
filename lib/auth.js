import axiosClient from "./axiosClient";
import { emitAuthChange } from "./authState";

const ACCESS_TOKEN_KEY = "access_token";
const USER_KEY = "user";

// ======================
// STORE AUTH
// ======================
const storeAuth = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

// ======================
// CLEAR AUTH
// ======================
export const clearAuth = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// ======================
// GET CURRENT USER
// ======================
export const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    clearAuth();
    return null;
  }
};

// ======================
// GET ACCESS TOKEN
// ======================
export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_KEY, res.data.token);
};

// ======================
// LOGIN
// ======================
export const login = async (login, password) => {
  try {
    const res = await axiosClient.post("/auth/login", {
      login,
      password,
    });

    const user = res.data.user;

    const current = getCurrentUser();

    if (current && current.id === user.id) {
      return {
        success: false,
        message: "User này đang đăng nhập",
      };
    }

    storeAuth(user);
    emitAuthChange();

    return { success: true, user };
  } catch (err) {
    return {
      success: false,
      message: err.response?.data?.message || "Đăng nhập thất bại",
    };
  }
};

// ======================
// REGISTER
// ======================
export const register = async (data) => {
  try {
    const res = await axiosClient.post("/auth/register", data);

    const user = res.data.user;

    storeAuth(user);
    emitAuthChange();

    return { success: true, user };
  } catch (err) {
    return {
      success: false,
      message: err.response?.data?.message || "Đăng ký thất bại",
    };
  }
};

// ======================
// LOGOUT
// ======================
export const logout = async () => {
  try {
    await axiosClient.post("/auth/logout");
  } catch {}

  clearAuth();
  emitAuthChange();
};

// ======================
// REFRESH (cookie only)
// ======================
export const refresh = async () => {
  try {
    await axiosClient.post("/auth/refresh");
    emitAuthChange();
    return true;
  } catch {
    clearAuth();
    return false;
  }
};

// ======================
// CHECK LOGIN
// ======================
export const isLoggedIn = () => {
  return !!getCurrentUser();
};

// ======================
// CHECK ADMIN
// ======================
export const isAdmin = () => {
  const user = getCurrentUser();
  return !!user?.is_admin;
};

