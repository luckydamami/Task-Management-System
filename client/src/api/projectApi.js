import axiosInstance from "./axiosInstance.js";
import { API_ENDPOINTS } from "./endpoints.js";

// Get all projects
export const getProjectsApi = async (params = {}, signal) => {
  const response = await axiosInstance.get(API_ENDPOINTS.PROJECTS.BASE, {
    params,
    signal,
  });

  return response.data;
};

// Create project
export const createProjectApi = async (data) => {
  const response = await axiosInstance.post(API_ENDPOINTS.PROJECTS.BASE, data);

  return response.data;
};

// Get single project
export const getProjectByIdApi = async (projectId, signal) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.PROJECTS.BY_ID(projectId),
    { signal },
  );

  return response.data;
};

// Update project
export const updateProjectApi = async (projectId, data) => {
  const response = await axiosInstance.patch(
    API_ENDPOINTS.PROJECTS.BY_ID(projectId),
    data,
  );

  return response.data;
};

// Delete project
export const deleteProjectApi = async (projectId) => {
  const response = await axiosInstance.delete(
    API_ENDPOINTS.PROJECTS.BY_ID(projectId),
  );

  return response.data;
};
