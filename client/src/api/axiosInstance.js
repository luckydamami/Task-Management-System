import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL;

if (!baseURL) {
  throw new Error("VITE_API_URL is not configured");
}

const axiosInstance = axios.create({
  baseURL,
  timeout: 15000,
  withCredentials: true,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Global unauthorized response handler
export const setupAuthInterceptor = (onUnauthorized) => {
  const interceptorId = axiosInstance.interceptors.response.use(
    (response) => response,

    (error) => {
      const status = error.response?.status;
      const url = error.config?.url || "";

      // Authentication endpoints handle their own errors
      const isAuthRequest = /(?:^|\/)auth(?:\/|$)/.test(url);

      if (status === 401 && !isAuthRequest) {
        onUnauthorized();
      }

      return Promise.reject(error);
    },
  );

  // Remove interceptor during cleanup
  return () => {
    axiosInstance.interceptors.response.eject(interceptorId);
  };
};

export default axiosInstance;
