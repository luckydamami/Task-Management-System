export const mockMembers = [
  {
    _id: "user-1",
    name: "Lucky",
    email: "demo@flow-pilot.example",
  },
  {
    _id: "user-2",
    name: "Rahul Sharma",
    email: "rahul@example.com",
  },
  {
    _id: "user-3",
    name: "Priya Singh",
    email: "priya@example.com",
  },
];

const getDate = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

export const taskMockData = [
  {
    _id: "task-1",
    projectId: "2",
    title: "Implement Authentication",
    description: "Implement login and registration APIs.",
    status: "completed",
    priority: "high",
    assignedTo: "user-1",
    dueDate: getDate(-2),
    completedAt: getDate(-3),
    createdAt: getDate(-10),
  },
  {
    _id: "task-2",
    projectId: "2",
    title: "Build Dashboard UI",
    description: "Create responsive dashboard components.",
    status: "in-progress",
    priority: "medium",
    assignedTo: "user-2",
    dueDate: getDate(3),
    completedAt: null,
    createdAt: getDate(-5),
  },
  {
    _id: "task-3",
    projectId: "2",
    title: "Create Project APIs",
    description: "Implement project CRUD operations.",
    status: "in-review",
    priority: "urgent",
    assignedTo: "user-3",
    dueDate: getDate(-1),
    completedAt: null,
    createdAt: getDate(-4),
  },
  {
    _id: "task-4",
    projectId: "2",
    title: "Write API Tests",
    description: "Test project and task APIs.",
    status: "todo",
    priority: "low",
    assignedTo: null,
    dueDate: getDate(7),
    completedAt: null,
    createdAt: getDate(-1),
  },
];
