import express from "express";

import {
  getTaskComments,
  createComment,
  updateComment,
  deleteComment,
} from "../controllers/commentController.js";

import { protect } from "../middleware/authMiddleware.js";

import { requireProjectMember } from "../middleware/projectMiddleware.js";

import { requirePermission } from "../middleware/authorizeMiddleware.js";

import { requireProjectTask } from "../middleware/taskMiddleware.js";

import validate, {
  validateQuery,
  validateParams,
} from "../middleware/validateMiddleware.js";

import {
  createCommentSchema,
  updateCommentSchema,
  commentQuerySchema,
  taskCommentParamsSchema,
  commentParamsSchema,
} from "../validators/commentValidator.js";

import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router({
  mergeParams: true,
});

router.use(protect, requireProjectMember, requireProjectTask);

// Get task comments
router.get(
  "/",
  requirePermission(PERMISSIONS.VIEW_TASK),
  validateParams(taskCommentParamsSchema),
  validateQuery(commentQuerySchema),
  getTaskComments,
);

// Create comment
router.post(
  "/",
  requirePermission(PERMISSIONS.ADD_COMMENT),
  validateParams(taskCommentParamsSchema),
  validate(createCommentSchema),
  createComment,
);

// Update own comment
router.patch(
  "/:commentId",
  requirePermission(PERMISSIONS.ADD_COMMENT),
  validateParams(commentParamsSchema),
  validate(updateCommentSchema),
  updateComment,
);

// Delete comment
router.delete(
  "/:commentId",
  requirePermission(PERMISSIONS.ADD_COMMENT),
  validateParams(commentParamsSchema),
  deleteComment,
);

export default router;
