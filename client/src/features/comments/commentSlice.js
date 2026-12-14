import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  comments: [],
  loading: false,
  error: null,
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
    },

    removeProjectComments: (state, action) => {
      state.comments = state.comments.filter(
        (comment) => comment.projectId !== action.payload,
      );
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
