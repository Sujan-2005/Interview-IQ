import axios from "axios";

export const ServerUrl =
  import.meta.env.VITE_SERVER_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: ServerUrl,
  withCredentials: true,
  timeout: 35000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
    }
    return Promise.reject(error);
  }
);

export const getApiErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ECONNABORTED") return "Request timed out. Please try again.";
  if (error?.message === "Network Error") return "Network error. Please check your connection.";
  return error?.message || fallback;
};

export default api;
