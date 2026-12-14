import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  projects: [],
  selectedProject: null,
  pagination: null,
  loading: false,
  error: null,
};

const projectSlice = createSlice({
  name: "projects",

  initialState,

  reducers: {
    setProjects: (state, action) => {
      state.projects = action.payload;
    },

    setSelectedProject: (state, action) => {
      state.selectedProject = action.payload;
    },

    // Create Project
    addProject: (state, action) => {
      state.projects.unshift(action.payload);
    },

    // Update Project
    updateProject: (state, action) => {
      const index = state.projects.findIndex(
        (project) => project._id === action.payload._id,
      );

      if (index !== -1) {
        state.projects[index] = {
          ...state.projects[index],
          ...action.payload,
        };
      }

      if (state.selectedProject?._id === action.payload._id) {
        state.selectedProject = {
          ...state.selectedProject,
          ...action.payload,
        };
      }
    },

    // Delete Project
    removeProject: (state, action) => {
      state.projects = state.projects.filter(
        (project) => project._id !== action.payload,
      );

      if (state.selectedProject?._id === action.payload) {
        state.selectedProject = null;
      }
    },

    setProjectPagination: (state, action) => {
      state.pagination = action.payload;
    },

    setProjectLoading: (state, action) => {
      state.loading = action.payload;
    },

    setProjectError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    clearProjectError: (state) => {
      state.error = null;
    },

    resetProjects: () => initialState,
  },
});

export const {
  setProjects,
  setSelectedProject,
  addProject,
  updateProject,
  removeProject,
  setProjectPagination,
  setProjectLoading,
  setProjectError,
  clearProjectError,
  resetProjects,
} = projectSlice.actions;

export default projectSlice.reducer;
