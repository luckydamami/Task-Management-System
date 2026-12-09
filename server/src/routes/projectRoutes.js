import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";

import taskRoutes from "./taskRoutes.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireProjectMember } from "../middleware/projectMiddleware.js";
import { requirePermission } from "../middleware/authorizeMiddleware.js";
import validate, { validateQuery } from "../middleware/validateMiddleware.js";

import {
  createProjectSchema,
  updateProjectSchema,
  projectQuerySchema,
} from "../validators/projectValidator.js";

import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router();

// Authentication required for all project APIs
router.use(protect);

// Create project
router.post("/", validate(createProjectSchema), createProject);

// Get all projects of current user
router.get("/", validateQuery(projectQuerySchema), getProjects);

// Tasks inside a project: /api/projects/:projectId/tasks
router.use("/:projectId/tasks", requireProjectMember, taskRoutes);

// Get single project
router.get(
  "/:projectId",
  requireProjectMember,
  requirePermission(PERMISSIONS.VIEW_PROJECT),
  getProjectById,
);

// Update project
router.patch(
  "/:projectId",
  requireProjectMember,
  requirePermission(PERMISSIONS.UPDATE_PROJECT),
  validate(updateProjectSchema),
  updateProject,
);

// Delete project
router.delete(
  "/:projectId",
  requireProjectMember,
  requirePermission(PERMISSIONS.DELETE_PROJECT),
  deleteProject,
);

export default router;
