import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import { requireProjectMember } from "../middleware/projectMiddleware.js";

import {
  authorize,
  requirePermission,
} from "../middleware/authorizeMiddleware.js";

import {
  requireProjectTask,
  canUpdateTaskStatus,
} from "../middleware/taskMiddleware.js";

import { PERMISSIONS } from "../constants/permissions.js";

import { ROLES } from "../constants/roles.js";

const router = express.Router();

// Authentication + membership for all test routes
router.use("/projects/:projectId", protect, requireProjectMember);

// Test project access
router.get(
  "/projects/:projectId/view",
  requirePermission(PERMISSIONS.VIEW_PROJECT),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Project access granted",
      data: {
        projectId: req.project._id,
        projectName: req.project.name,
        role: req.projectRole,
      },
    });
  },
);

// Test project update permission
router.patch(
  "/projects/:projectId/update",
  requirePermission(PERMISSIONS.UPDATE_PROJECT),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Project update permission granted",
      role: req.projectRole,
    });
  },
);

// Test project deletion permission
router.delete(
  "/projects/:projectId/delete",
  requirePermission(PERMISSIONS.DELETE_PROJECT),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Project delete permission granted",
      role: req.projectRole,
    });
  },
);

// Test role-based middleware
router.get(
  "/projects/:projectId/management",
  authorize(ROLES.OWNER, ROLES.MANAGER),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Management access granted",
      role: req.projectRole,
    });
  },
);

// Test task status update permission
router.patch(
  "/projects/:projectId/tasks/:taskId/status",
  requireProjectTask,
  canUpdateTaskStatus,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Task status update permission granted",
      data: {
        taskId: req.task._id,
        role: req.projectRole,
      },
    });
  },
);

export default router;
