import { createSlice } from "@reduxjs/toolkit";

import {
  fetchProjects,
  createProject,
  fetchProjectById,
  editProject,
  deleteProject,
} from "./projectThunks.js";

const initialState = {
  projects: [],
  selectedProject: null,
  pagination: null,

  loading: false,
  detailLoading: false,
  mutationLoading: false,

  error: null,
  detailError: null,
  mutationError: null,

  listRequestId: null,
  detailRequestId: null,
  mutationRequestId: null,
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

    addProject: (state, action) => {
      state.projects.unshift(action.payload);
    },

    updateProject: (state, action) => {
      const project = state.projects.find(
        (item) => item._id === action.payload._id,
      );

      if (project) {
        Object.assign(project, action.payload);
      }

      if (state.selectedProject?._id === action.payload._id) {
        Object.assign(state.selectedProject, action.payload);
      }
    },

    removeProject: (state, action) => {
      state.projects = state.projects.filter(
        (project) => project._id !== action.payload,
      );

      if (state.selectedProject?._id === action.payload) {
        state.selectedProject = null;
      }
    },

    resetProjects: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // FETCH ALL PROJECTS

      .addCase(fetchProjects.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.listRequestId = action.meta.requestId;
      })

      .addCase(fetchProjects.fulfilled, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) return;

        state.projects = action.payload.projects;
        state.pagination = action.payload.pagination;
        state.loading = false;
        state.listRequestId = null;
      })

      .addCase(fetchProjects.rejected, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) return;

        state.loading = false;
        state.listRequestId = null;

        if (!action.meta.aborted) {
          state.error = action.payload || "Unable to fetch projects";
        }
      })

      // FETCH SINGLE PROJECT

      .addCase(fetchProjectById.pending, (state, action) => {
        state.detailLoading = true;
        state.detailError = null;
        state.selectedProject = null;
        state.detailRequestId = action.meta.requestId;
      })

      .addCase(fetchProjectById.fulfilled, (state, action) => {
        if (state.detailRequestId !== action.meta.requestId) return;

        state.selectedProject = action.payload;
        state.detailLoading = false;
        state.detailRequestId = null;
      })

      .addCase(fetchProjectById.rejected, (state, action) => {
        if (state.detailRequestId !== action.meta.requestId) return;

        state.detailLoading = false;
        state.detailRequestId = null;

        if (!action.meta.aborted) {
          state.detailError = action.payload || "Unable to fetch project";
        }
      });

    // Common lifecycle for create, edit and delete

    const mutations = [createProject, editProject, deleteProject];

    mutations.forEach((thunk) => {
      builder

        .addCase(thunk.pending, (state, action) => {
          state.mutationLoading = true;
          state.mutationError = null;
          state.mutationRequestId = action.meta.requestId;
        })

        .addCase(thunk.fulfilled, (state, action) => {
          if (state.mutationRequestId !== action.meta.requestId) return;

          state.mutationLoading = false;
          state.mutationRequestId = null;

          if (thunk === editProject) {
            const project = state.projects.find(
              (item) => item._id === action.payload._id,
            );

            if (project) {
              Object.assign(project, action.payload);
            }

            if (state.selectedProject?._id === action.payload._id) {
              Object.assign(state.selectedProject, action.payload);
            }
          }

          if (thunk === deleteProject) {
            state.projects = state.projects.filter(
              (item) => item._id !== action.payload,
            );

            if (state.selectedProject?._id === action.payload) {
              state.selectedProject = null;
            }
          }
        })

        .addCase(thunk.rejected, (state, action) => {
          if (state.mutationRequestId !== action.meta.requestId) return;

          state.mutationLoading = false;
          state.mutationRequestId = null;
          state.mutationError = action.payload || "Project operation failed";
        });
    });
  },
});

export const {
  setProjects,
  setSelectedProject,
  setProjectPagination,
  setProjectLoading,
  setProjectError,
  clearProjectError,
  addProject,
  updateProject,
  removeProject,
  resetProjects,
} = projectSlice.actions;

export default projectSlice.reducer;
