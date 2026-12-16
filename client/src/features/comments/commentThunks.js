import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getCommentsApi,
  addCommentApi,
  updateCommentApi,
  deleteCommentApi,
} from "../../api/commentApi.js";

// Normalize backend comment data
const normalizeComment = (comment, projectId, taskId) => {
  const author = comment.userId;

  return {
    ...comment,
    projectId,
    taskId,
    authorId: author?._id ?? (typeof author === "string" ? author : null),
    authorName: author?.name ?? comment.authorName ?? "Unknown user",
    authorAvatar: author?.avatar ?? null,
  };
};

// Extract backend error
const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.message ||
  (typeof error === "string" ? error : fallback);

// Fetch comments
export const fetchTaskComments = createAsyncThunk(
  "comments/fetchTaskComments",
  async ({ projectId, taskId, page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await getCommentsApi(projectId, taskId, { page, limit });

      const { comments, pagination } = response.data;

      if (!Array.isArray(comments)) {
        throw new Error("Invalid comments response");
      }

      return {
        projectId,
        taskId,
        comments: comments.map((comment) =>
          normalizeComment(comment, projectId, taskId),
        ),
        pagination,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to fetch comments"),
      );
    }
  },
);

// Add comment
export const addTaskComment = createAsyncThunk(
  "comments/addTaskComment",
  async ({ projectId, taskId, commentData }, { rejectWithValue }) => {
    try {
      const response = await addCommentApi(projectId, taskId, commentData);

      return normalizeComment(response.data.comment, projectId, taskId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to add comment"));
    }
  },
);

// Update comment
export const updateTaskComment = createAsyncThunk(
  "comments/updateTaskComment",
  async (
    { projectId, taskId, commentId, commentData },
    { rejectWithValue },
  ) => {
    try {
      const response = await updateCommentApi(
        projectId,
        taskId,
        commentId,
        commentData,
      );

      return normalizeComment(response.data.comment, projectId, taskId);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to update comment"),
      );
    }
  },
);

// Delete comment
export const deleteTaskComment = createAsyncThunk(
  "comments/deleteTaskComment",
  async ({ projectId, taskId, commentId }, { rejectWithValue }) => {
    try {
      await deleteCommentApi(projectId, taskId, commentId);

      return { projectId, taskId, commentId };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to delete comment"),
      );
    }
  },
);
