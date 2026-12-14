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
  setProjectPagination,
  setProjectLoading,
  setProjectError,
  clearProjectError,
  resetProjects,
} = projectSlice.actions;

export default projectSlice.reducer;
