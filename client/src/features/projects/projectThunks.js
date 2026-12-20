import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getProjectsApi,
  createProjectApi,
  getProjectByIdApi,
  updateProjectApi,
  deleteProjectApi,
} from "../../api/projectApi.js";

import { getApiErrorMessage } from "../../utils/apiError.js";

import { removeTask } from "../tasks/taskSlice.js";
import { removeProjectMembers } from "../members/memberSlice.js";
import { removeProjectComments } from "../comments/commentSlice.js";

// Extract project object from API response
const extractProject = (response) => {
  const project = response.data?.project || response.data || response.project;

  if (!project?._id) {
    throw new Error("Invalid project response from server.");
  }

  return {
    ...project,
    ...response.data?.statistics,
    ...(response.data?.role && { role: response.data.role }),
  };
};

// GET ALL PROJECTS
export const fetchProjects = createAsyncThunk(
  "projects/fetchAll",

  async (params, { rejectWithValue, signal }) => {
    try {
      const response = await getProjectsApi(params, signal);

      const projects =
        response.data?.projects || response.projects || response.data;

      if (!Array.isArray(projects)) {
        throw new Error("Invalid project list response.");
      }

      const pagination =
        response.data?.pagination || response.pagination || null;

      return {
        projects,
        pagination,
      };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// CREATE PROJECT
export const createProject = createAsyncThunk(
  "projects/create",

  async (data, { rejectWithValue }) => {
    try {
      const response = await createProjectApi(data);

      return extractProject(response);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// GET SINGLE PROJECT
export const fetchProjectById = createAsyncThunk(
  "projects/fetchById",

  async (projectId, { rejectWithValue, signal }) => {
    try {
      const response = await getProjectByIdApi(projectId, signal);

      return extractProject(response);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// UPDATE PROJECT
export const editProject = createAsyncThunk(
  "projects/update",

  async ({ projectId, data }, { rejectWithValue }) => {
    try {
      const response = await updateProjectApi(projectId, data);

      return extractProject(response);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// DELETE PROJECT
export const deleteProject = createAsyncThunk(
  "projects/delete",

  async (projectId, { dispatch, getState, rejectWithValue }) => {
    try {
      await deleteProjectApi(projectId);

      // Clean related frontend state
      const tasks = getState().tasks.tasks;

      tasks
        .filter((task) => task.projectId === projectId)
        .forEach((task) => {
          dispatch(removeTask(task._id));
        });

      dispatch(removeProjectMembers(projectId));
      dispatch(removeProjectComments(projectId));

      return projectId;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);
