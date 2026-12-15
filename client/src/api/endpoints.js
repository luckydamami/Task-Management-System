export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },

  PROJECTS: {
    BASE: "/projects",

    BY_ID: (projectId) => `/projects/${projectId}`,
  },

  TASKS: {
    BASE: (projectId) => `/projects/${projectId}/tasks`,

    BY_ID: (projectId, taskId) => `/projects/${projectId}/tasks/${taskId}`,

    STATS: (projectId) => `/projects/${projectId}/tasks/stats`,

    ASSIGN: (projectId, taskId) =>
      `/projects/${projectId}/tasks/${taskId}/assign`,

    STATUS: (projectId, taskId) =>
      `/projects/${projectId}/tasks/${taskId}/status`,

    MY_TASKS: "/tasks/my-tasks",
  },

  MEMBERS: {
    BASE: (projectId) => `/projects/${projectId}/members`,

    BY_ID: (projectId, memberId) =>
      `/projects/${projectId}/members/${memberId}`,

    ROLE: (projectId, memberId) =>
      `/projects/${projectId}/members/${memberId}/role`,
  },

  COMMENTS: {
    BASE: (projectId, taskId) =>
      `/projects/${projectId}/tasks/${taskId}/comments`,

    BY_ID: (projectId, taskId, commentId) =>
      `/projects/${projectId}/tasks/${taskId}/comments/${commentId}`,
  },
};
