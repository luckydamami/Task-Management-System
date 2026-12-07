import express from "express";

import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  assignTask,
  updateTaskStatus,
  deleteTask,
  getMyTasks,
  getTaskStatistics,
} from "../controllers/taskController.js";

import { protect } from "../middleware/authMiddleware.js";

import { requireProjectMember } from "../middleware/projectMiddleware.js";

import { requirePermission } from "../middleware/authorizeMiddleware.js";

import {
  requireProjectTask,
  canUpdateTaskStatus,
} from "../middleware/taskMiddleware.js";

import validate, { validateQuery } from "../middleware/validateMiddleware.js";

import {
  createTaskSchema,
  updateTaskSchema,
  assignTaskSchema,
  updateTaskStatusSchema,
  taskQuerySchema,
  myTaskQuerySchema,
} from "../validators/taskValidator.js";

import { PERMISSIONS } from "../constants/permissions.js";

// Project-specific task routes
const router = express.Router({
  mergeParams: true,
});

router.use(protect, requireProjectMember);

// Create Task
router.post(
  "/",
  requirePermission(PERMISSIONS.CREATE_TASK),
  validate(createTaskSchema),
  createTask,
);

// Get All Project Tasks
router.get(
  "/",
  requirePermission(PERMISSIONS.VIEW_TASK),
  validateQuery(taskQuerySchema),
  getTasks,
);

// Task Statistics
router.get(
  "/stats",
  requirePermission(PERMISSIONS.VIEW_TASK),
  getTaskStatistics,
);

// Get Single Task
router.get(
  "/:taskId",
  requirePermission(PERMISSIONS.VIEW_TASK),
  requireProjectTask,
  getTaskById,
);

// Update Task Details
router.patch(
  "/:taskId",
  requirePermission(PERMISSIONS.UPDATE_TASK),
  requireProjectTask,
  validate(updateTaskSchema),
  updateTask,
);

// Assign Task
router.patch(
  "/:taskId/assign",
  requirePermission(PERMISSIONS.ASSIGN_TASK),
  requireProjectTask,
  validate(assignTaskSchema),
  assignTask,
);

// Update Task Status
router.patch(
  "/:taskId/status",
  requireProjectTask,
  canUpdateTaskStatus,
  validate(updateTaskStatusSchema),
  updateTaskStatus,
);

// Delete Task
router.delete(
  "/:taskId",
  requirePermission(PERMISSIONS.DELETE_TASK),
  requireProjectTask,
  deleteTask,
);

// Separate My Tasks Router
export const myTaskRouter = express.Router();

myTaskRouter.get(
  "/my-tasks",
  protect,
  validateQuery(myTaskQuerySchema),
  getMyTasks,
);

export default router;
