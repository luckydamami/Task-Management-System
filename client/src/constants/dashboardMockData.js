const getUpcomingDate = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

export const dashboardStats = {
  totalProjects: 4,
  totalTasks: 48,
  completedTasks: 24,
  overdueTasks: 5,
};

export const taskStatusData = [
  { name: "Todo", value: 8, color: "#CBD5E1" },
  { name: "In Progress", value: 12, color: "#6366F1" },
  { name: "In Review", value: 4, color: "#F59E0B" },
  { name: "Completed", value: 24, color: "#22C55E" },
];

export const recentProjects = [
  {
    _id: "1",
    name: "E-commerce Platform",
    status: "in-progress",
    totalTasks: 12,
    completedTasks: 9,
  },
  {
    _id: "2",
    name: "Flow-Pilot Application",
    status: "in-progress",
    totalTasks: 12,
    completedTasks: 6,
  },
  {
    _id: "3",
    name: "Portfolio Website",
    status: "completed",
    totalTasks: 4,
    completedTasks: 4,
  },
  {
    _id: "4",
    name: "Analytics Dashboard",
    status: "in-progress",
    totalTasks: 20,
    completedTasks: 5,
  },
];

export const upcomingTasks = [
  {
    _id: "1",
    title: "Implement Authentication",
    projectName: "E-commerce Platform",
    priority: "high",
    status: "in-progress",
    dueDate: getUpcomingDate(2),
  },
  {
    _id: "2",
    title: "Design Dashboard UI",
    projectName: "Flow-Pilot Application",
    priority: "medium",
    status: "todo",
    dueDate: getUpcomingDate(4),
  },
  {
    _id: "3",
    title: "Create Project API",
    projectName: "Analytics Dashboard",
    priority: "urgent",
    status: "in-review",
    dueDate: getUpcomingDate(6),
  },
  {
    _id: "4",
    title: "Implement Product Filters",
    projectName: "E-commerce Platform",
    priority: "low",
    status: "todo",
    dueDate: getUpcomingDate(8),
  },
];
