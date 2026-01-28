import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";
import authService from "./auth.service";

// Create axios instance
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://localhost:8246",
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("access_token");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      // Handle 401: Unauthorized
      if (error.response.status === 401) {
        authService.logout();
      }
      if (error.response.status === 403) {
        return Promise.reject(
          new Error("You do not have permission to access this resource.")
        );
      }

    } else if (error.request) {
      // Network error or no response
      console.error("Network error: ", error.message);
      toast.error("Network error. Please try again later.");
    } else {
      // Something else
      console.error("Axios error: ", error.message);
      toast.error("An unexpected error occurred. Please try again.");
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
