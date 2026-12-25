import { projectMockData } from "./projectMockData.js";

export const mockUsers = [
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
  {
    _id: "user-4",
    name: "Aman Verma",
    email: "aman@example.com",
  },
  {
    _id: "user-5",
    name: "Neha Sharma",
    email: "neha@example.com",
  },
];

export const memberMockData = [
  // Owner membership for every mock project
  ...projectMockData.map((project) => ({
    _id: `owner-${project._id}`,
    projectId: project._id,
    userId: "user-1",
    name: "Lucky",
    email: "demo@flow-pilot.example",
    role: "owner",
    joinedAt: project.createdAt,
  })),

  {
    _id: "membership-1",
    projectId: "2",
    userId: "user-2",
    name: "Rahul Sharma",
    email: "rahul@example.com",
    role: "manager",
    joinedAt: "2026-12-03T10:00:00.000Z",
  },

  {
    _id: "membership-2",
    projectId: "2",
    userId: "user-3",
    name: "Priya Singh",
    email: "priya@example.com",
    role: "member",
    joinedAt: "2026-12-04T10:00:00.000Z",
  },
];
