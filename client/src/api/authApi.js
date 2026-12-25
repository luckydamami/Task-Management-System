import axiosInstance from "./axiosInstance.js";
import { API_ENDPOINTS } from "./endpoints.js";

// Register user
export const registerApi = async (data) => {
  const response = await axiosInstance.post(API_ENDPOINTS.AUTH.REGISTER, data);

  return response.data;
};

// Login user
export const loginApi = async (data) => {
  const response = await axiosInstance.post(API_ENDPOINTS.AUTH.LOGIN, data);

  return response.data;
};

// Logout user
export const logoutApi = async () => {
  const response = await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);

  return response.data;
};

// Get authenticated user
export const getMeApi = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.AUTH.ME, {
    timeout: 60_000,
  });

  return response.data;
};
