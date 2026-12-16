import { createSlice } from "@reduxjs/toolkit";
import { fetchTaskComments } from "./commentThunks.js";

const initialState = {
  comments: [],
  loading: false,
  error: null,
  pagination: null,
  activeProjectId: null,
  activeTaskId: null,
  activeRequestId: null,
};

const clearActiveRequest = (state) => {
  state.activeProjectId = null;
  state.activeTaskId = null;
  state.activeRequestId = null;
  state.pagination = null;
  state.loading = false;
  state.error = null;
};

const commentSlice = createSlice({
  name: "comments",
  initialState,

  reducers: {
    setComments: (state, action) => {
      state.comments = action.payload;
    },

    addComment: (state, action) => {
      state.comments.push(action.payload);
    },

    updateComment: (state, action) => {
      const comment = state.comments.find(
        (item) => item._id === action.payload._id,
      );

      if (comment) {
        Object.assign(comment, action.payload);
      }
    },

    removeComment: (state, action) => {
      state.comments = state.comments.filter(
        (comment) => comment._id !== action.payload,
      );
    },

    removeTaskComments: (state, action) => {
      state.comments = state.comments.filter(
        (comment) => comment.taskId !== action.payload,
      );

      if (state.activeTaskId === action.payload) {
        clearActiveRequest(state);
      }
    },

    removeProjectComments: (state, action) => {
      state.comments = state.comments.filter(
        (comment) => comment.projectId !== action.payload,
      );

      if (state.activeProjectId === action.payload) {
        clearActiveRequest(state);
      }
    },

    setCommentLoading: (state, action) => {
      state.loading = action.payload;
    },

    setCommentError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    clearCommentError: (state) => {
      state.error = null;
    },

    resetComments: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // Fetch comments - Pending
      .addCase(fetchTaskComments.pending, (state, action) => {
        state.loading = true;
        state.error = null;

        state.activeProjectId = action.meta.arg.projectId;
        state.activeTaskId = action.meta.arg.taskId;
        state.activeRequestId = action.meta.requestId;
      })

      // Fetch comments - Fulfilled
      .addCase(fetchTaskComments.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) {
          return;
        }

        const { projectId, taskId, comments, pagination } = action.payload;

        state.comments = [
          ...state.comments.filter(
            (comment) =>
              !(comment.projectId === projectId && comment.taskId === taskId),
          ),
          ...comments,
        ];

        state.pagination = pagination;
        state.loading = false;
        state.activeRequestId = null;
      })

      // Fetch comments - Rejected
      .addCase(fetchTaskComments.rejected, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) {
          return;
        }

        state.loading = false;
        state.activeRequestId = null;

        state.error = action.meta.aborted
          ? null
          : action.payload ||
            action.error.message ||
            "Unable to fetch comments";
      });
  },
});

export const {
  setComments,
  addComment,
  updateComment,
  removeComment,
  removeTaskComments,
  removeProjectComments,
  setCommentLoading,
  setCommentError,
  clearCommentError,
  resetComments,
} = commentSlice.actions;

export default commentSlice.reducer;
