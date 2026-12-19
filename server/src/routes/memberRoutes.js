import express from "express";

import {
  getProjectMembers,
  getAvailableUsers,
  addMember,
  updateMemberRole,
  removeMember,
} from "../controllers/memberController.js";

import { protect } from "../middleware/authMiddleware.js";

import { requireProjectMember } from "../middleware/projectMiddleware.js";

import { requirePermission } from "../middleware/authorizeMiddleware.js";

import validate, { validateParams } from "../middleware/validateMiddleware.js";

import {
  addMemberSchema,
  updateMemberRoleSchema,
  projectMemberParamsSchema,
  memberParamsSchema,
} from "../validators/memberValidator.js";

import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router({
  mergeParams: true,
});

router.use(protect, requireProjectMember);

// Get all project members
router.get(
  "/",
  requirePermission(PERMISSIONS.VIEW_MEMBERS),
  validateParams(projectMemberParamsSchema),
  getProjectMembers,
);

router.get(
  "/available-users",
  requirePermission(PERMISSIONS.ADD_MEMBER),
  validateParams(projectMemberParamsSchema),
  getAvailableUsers,
);

// Add member
router.post(
  "/",
  requirePermission(PERMISSIONS.ADD_MEMBER),
  validateParams(projectMemberParamsSchema),
  validate(addMemberSchema),
  addMember,
);

// Update member role
router.patch(
  "/:memberId/role",
  requirePermission(PERMISSIONS.UPDATE_MEMBER_ROLE),
  validateParams(memberParamsSchema),
  validate(updateMemberRoleSchema),
  updateMemberRole,
);

// Remove member
router.delete(
  "/:memberId",
  requirePermission(PERMISSIONS.REMOVE_MEMBER),
  validateParams(memberParamsSchema),
  removeMember,
);

export default router;
