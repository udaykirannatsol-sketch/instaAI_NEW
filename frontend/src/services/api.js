
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("instaAI_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle API errors
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const requestUrl = error.config?.url || "";

    const isAuthRequest = /\/auth\/(login|register)$/.test(requestUrl);

    if (
      error.response?.status === 401 &&
      !isAuthRequest &&
      localStorage.getItem("instaAI_token")
    ) {
      localStorage.removeItem("instaAI_token");
      localStorage.removeItem("instaAI_user");

      window.dispatchEvent(
        new Event("instaai:session-expired")
      );
    }

    return Promise.reject(error);
  }
);

export default api;
