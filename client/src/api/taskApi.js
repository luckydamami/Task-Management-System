import axiosInstance from "./axiosInstance.js";
import { API_ENDPOINTS } from "./endpoints.js";

const TASKS = API_ENDPOINTS.TASKS;

// Get project tasks
export const getTasksApi = async (projectId, params = {}, signal) => {
  const response = await axiosInstance.get(TASKS.BASE(projectId), {
    params,
    signal,
  });

  return response.data;
};

// Create task
export const createTaskApi = async (projectId, data) => {
  const response = await axiosInstance.post(TASKS.BASE(projectId), data);

  return response.data;
};

// Get task details
export const getTaskByIdApi = async (projectId, taskId, signal) => {
  const response = await axiosInstance.get(TASKS.BY_ID(projectId, taskId), {
    signal,
  });

  return response.data;
};

// Update task
export const updateTaskApi = async (projectId, taskId, data) => {
  const response = await axiosInstance.patch(
    TASKS.BY_ID(projectId, taskId),
    data,
  );

  return response.data;
};

// Delete task
export const deleteTaskApi = async (projectId, taskId) => {
  const response = await axiosInstance.delete(TASKS.BY_ID(projectId, taskId));

  return response.data;
};

// Assign task
export const assignTaskApi = async (projectId, taskId, data) => {
  const response = await axiosInstance.patch(
    TASKS.ASSIGN(projectId, taskId),
    data,
  );

  return response.data;
};

// Update task status
export const updateTaskStatusApi = async (projectId, taskId, data) => {
  const response = await axiosInstance.patch(
    TASKS.STATUS(projectId, taskId),
    data,
  );

  return response.data;
};

// Get project task statistics
export const getTaskStatsApi = async (projectId, signal) => {
  const response = await axiosInstance.get(TASKS.STATS(projectId), { signal });

  return response.data;
};
// Get assigned tasks of current user
export const getMyTasksApi = async (params = {}, signal) => {
  const response = await axiosInstance.get("/tasks/my-tasks", {
    params,
    signal,
  });

  return response.data;
};
