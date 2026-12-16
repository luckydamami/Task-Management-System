import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getTasksApi,
  createTaskApi,
  getTaskByIdApi,
  updateTaskApi,
  deleteTaskApi,
  assignTaskApi,
  updateTaskStatusApi,
  getTaskStatsApi,
} from "../../api/taskApi.js";

import { getApiErrorMessage } from "../../utils/apiError.js";
import { getAllMyTasks, getAllProjectTasks } from "../../api/workspaceApi.js";

// Normalize populated MongoDB references
const getId = (value) => {
  if (!value) return null;

  return typeof value === "object" ? value._id || value.id : value;
};

const normalizeTask = (task) => ({
  ...task,
  projectId: getId(task.projectId),
  assignedTo: getId(task.assignedTo),
});

// Extract task from API response
const extractTask = (response) => {
  const task = response.data?.task || response.task || response.data;

  if (!task?._id) {
    throw new Error("Invalid task response from server.");
  }

  return normalizeTask(task);
};

// FETCH PROJECT TASKS
export const fetchTasks = createAsyncThunk(
  "tasks/fetchAll",

  async ({ projectId, params, all = false }, { rejectWithValue, signal }) => {
    try {
      // Fetch all project tasks for Kanban Board
      if (all) {
        const tasks = await getAllProjectTasks(projectId, signal);

        return {
          tasks: tasks.map(normalizeTask),
          pagination: null,
        };
      }

      // Normal paginated task listing
      const response = await getTasksApi(projectId, params, signal);

      const tasks = response.data?.tasks || response.tasks || response.data;

      if (!Array.isArray(tasks)) {
        throw new Error("Invalid task list response.");
      }

      return {
        tasks: tasks.map(normalizeTask),

        pagination: response.data?.pagination || response.pagination || null,
      };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// CREATE TASK
export const createTask = createAsyncThunk(
  "tasks/create",

  async ({ projectId, data }, { rejectWithValue }) => {
    try {
      return extractTask(await createTaskApi(projectId, data));
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// FETCH SINGLE TASK
export const fetchTaskById = createAsyncThunk(
  "tasks/fetchById",

  async ({ projectId, taskId }, { rejectWithValue, signal }) => {
    try {
      return extractTask(await getTaskByIdApi(projectId, taskId, signal));
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// UPDATE TASK
export const editTask = createAsyncThunk(
  "tasks/update",

  async ({ projectId, taskId, data }, { rejectWithValue }) => {
    try {
      return extractTask(await updateTaskApi(projectId, taskId, data));
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// DELETE TASK
export const deleteTask = createAsyncThunk(
  "tasks/delete",

  async ({ projectId, taskId }, { rejectWithValue }) => {
    try {
      await deleteTaskApi(projectId, taskId);

      return taskId;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// ASSIGN TASK
export const assignTask = createAsyncThunk(
  "tasks/assign",

  async ({ projectId, taskId, data }, { rejectWithValue }) => {
    try {
      return extractTask(await assignTaskApi(projectId, taskId, data));
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// UPDATE TASK STATUS
export const changeTaskStatus = createAsyncThunk(
  "tasks/changeStatus",

  async ({ projectId, taskId, data }, { rejectWithValue }) => {
    try {
      return extractTask(await updateTaskStatusApi(projectId, taskId, data));
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// FETCH TASK STATISTICS
export const fetchTaskStats = createAsyncThunk(
  "tasks/fetchStats",

  async (projectId, { rejectWithValue, signal }) => {
    try {
      const response = await getTaskStatsApi(projectId, signal);

      return response.data?.stats || response.data?.statistics || response.data;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// FETCH MY TASKS
export const fetchMyTasks = createAsyncThunk(
  "tasks/fetchMyTasks",

  async (_, { rejectWithValue, signal }) => {
    try {
      const tasks = await getAllMyTasks(signal);

      return {
        tasks: tasks.map(normalizeTask),
        pagination: null,
      };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);
