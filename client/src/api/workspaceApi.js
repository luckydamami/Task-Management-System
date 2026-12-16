import { getProjectsApi } from "./projectApi.js";

import { getMyTasksApi, getTaskStatsApi, getTasksApi } from "./taskApi.js";

import { TASK_STATUS } from "../constants/taskConstants.js";

// Fetch every page from a paginated API
const fetchAllPages = async (request, dataKey, limit, signal) => {
  const items = new Map();

  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const response = await request({ page, limit }, signal);

    const data = response.data;
    const records = data?.[dataKey];
    const pagination = data?.pagination;

    if (!Array.isArray(records) || !pagination) {
      throw new Error(`Invalid ${dataKey} response`);
    }

    records.forEach((record) => {
      items.set(record._id, record);
    });

    hasNextPage = pagination.hasNextPage ?? page < pagination.totalPages;

    page += 1;
  }

  return Array.from(items.values());
};

// Fetch all workspace projects
export const getAllWorkspaceProjects = (signal) =>
  fetchAllPages(getProjectsApi, "projects", 50, signal);

// Fetch all tasks assigned to logged-in user
export const getAllMyTasks = (signal) =>
  fetchAllPages(getMyTasksApi, "tasks", 100, signal);

// Fetch complete dashboard data
export const getDashboardData = async (signal) => {
  const [projects, myTasks] = await Promise.all([
    getAllWorkspaceProjects(signal),
    getAllMyTasks(signal),
  ]);

  const dashboardStats = {
    totalProjects: projects.length,
    totalTasks: 0,
    completedTasks: 0,
    overdueTasks: 0,
  };

  const statusCounts = {
    todo: 0,
    inProgress: 0,
    inReview: 0,
    completed: 0,
  };

  const projectsWithStats = [];

  // Fetch project statistics in batches
  for (let index = 0; index < projects.length; index += 5) {
    const batch = projects.slice(index, index + 5);

    const results = await Promise.all(
      batch.map(async (project) => {
        const response = await getTaskStatsApi(project._id, signal);

        const stats =
          response.data?.stats ?? response.data?.statistics ?? response.data;

        if (!Number.isFinite(stats?.totalTasks)) {
          throw new Error("Invalid task statistics response");
        }

        dashboardStats.totalTasks += stats.totalTasks;
        dashboardStats.completedTasks += stats.completed;
        dashboardStats.overdueTasks += stats.overdue;

        statusCounts.todo += stats.todo;
        statusCounts.inProgress += stats.inProgress;
        statusCounts.inReview += stats.inReview;
        statusCounts.completed += stats.completed;

        return {
          ...project,
          totalTasks: stats.totalTasks,
          completedTasks: stats.completed,
        };
      }),
    );

    projectsWithStats.push(...results);
  }

  const taskStatusData = [
    {
      name: "Todo",
      value: statusCounts.todo,
      color: "#94a3b8",
    },
    {
      name: "In Progress",
      value: statusCounts.inProgress,
      color: "#3b82f6",
    },
    {
      name: "In Review",
      value: statusCounts.inReview,
      color: "#f59e0b",
    },
    {
      name: "Completed",
      value: statusCounts.completed,
      color: "#22c55e",
    },
  ];

  // Recent projects
  const recentProjects = [...projectsWithStats]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // Upcoming assigned tasks
  const now = Date.now();

  const upcomingTasks = myTasks
    .filter(
      (task) =>
        task.status !== TASK_STATUS.COMPLETED &&
        task.dueDate &&
        new Date(task.dueDate).getTime() >= now,
    )
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5)
    .map((task) => ({
      ...task,

      projectName:
        task.projectId?.name ??
        projects.find((project) => project._id === task.projectId)?.name ??
        "Unknown Project",
    }));

  return {
    dashboardStats,
    taskStatusData,
    recentProjects,
    upcomingTasks,
  };
};
// Fetch all tasks for a particular project
export const getAllProjectTasks = (projectId, signal) =>
  fetchAllPages(
    (params, requestSignal) => getTasksApi(projectId, params, requestSignal),
    "tasks",
    100,
    signal,
  );
