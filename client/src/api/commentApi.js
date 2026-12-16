import axiosInstance from "./axiosInstance.js";

// Get Task Comments
export const getCommentsApi = async (projectId, taskId, params = {}) => {
  const response = await axiosInstance.get(
    `/projects/${projectId}/tasks/${taskId}/comments`,
    { params },
  );

  return response.data;
};

// Add Comment
export const addCommentApi = async (projectId, taskId, commentData) => {
  const response = await axiosInstance.post(
    `/projects/${projectId}/tasks/${taskId}/comments`,
    commentData,
  );

  return response.data;
};

// Update Comment
export const updateCommentApi = async (
  projectId,
  taskId,
  commentId,
  commentData,
) => {
  const response = await axiosInstance.patch(
    `/projects/${projectId}/tasks/${taskId}/comments/${commentId}`,
    commentData,
  );

  return response.data;
};

// Delete Comment
export const deleteCommentApi = async (projectId, taskId, commentId) => {
  const response = await axiosInstance.delete(
    `/projects/${projectId}/tasks/${taskId}/comments/${commentId}`,
  );

  return response.data;
};
