import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  registerApi,
  loginApi,
  logoutApi,
  getMeApi,
} from "../../api/authApi.js";

import { getApiErrorMessage } from "../../utils/apiError.js";

import { resetProjects } from "../projects/projectSlice.js";
import { resetTasks } from "../tasks/taskSlice.js";
import { resetMembers } from "../members/memberSlice.js";
import { resetComments } from "../comments/commentSlice.js";

// Register user
export const registerUser = createAsyncThunk(
  "auth/register",
  async (data, { rejectWithValue }) => {
    try {
      return await registerApi(data);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// Login user
export const loginUser = createAsyncThunk(
  "auth/login",
  async (data, { rejectWithValue }) => {
    try {
      await loginApi(data);

      // Verify authenticated session
      const response = await getMeApi();

      const user = response.data?.user || response.data || response.user;

      if (!user || !(user._id || user.id)) {
        throw new Error("Invalid user response from server.");
      }

      return {
        _id: user._id || user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// Logout user
export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await logoutApi();

      dispatch(resetProjects());
      dispatch(resetTasks());
      dispatch(resetMembers());
      dispatch(resetComments());

      return true;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// Restore authenticated session
export const restoreSession = createAsyncThunk(
  "auth/restoreSession",

  async (_, { rejectWithValue }) => {
    try {
      const response = await getMeApi();

      const user = response.data?.user || response.data || response.user;

      if (!user || !(user._id || user.id)) {
        throw new Error("Invalid user response from server.");
      }

      return {
        _id: user._id || user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      };
    } catch (error) {
      // No valid authentication session
      if (error.response?.status === 401) {
        return null;
      }

      // Network or server error
      return rejectWithValue(getApiErrorMessage(error));
    }
  },

  {
    condition: (_, { getState }) => {
      return !getState().auth.initializing;
    },
  },
);
