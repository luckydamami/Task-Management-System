import mongoose from "mongoose";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ROLES } from "../constants/roles.js";

export const requireProjectMember = asyncHandler(async (req, res, next) => {
  const { projectId } = req.params;

  if (!mongoose.isObjectIdOrHexString(projectId)) {
    throw new ApiError(400, "Invalid project ID");
  }

  const membership = await ProjectMember.findOne({
    projectId,
    userId: req.user._id,
  });

  if (!membership) {
    throw new ApiError(404, "Project not found");
  }

  const project = await Project.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  // Verify ownership consistency
  const isActualOwner = project.ownerId.equals(req.user._id);

  const hasOwnerRole = membership.role === ROLES.OWNER;

  if (isActualOwner !== hasOwnerRole) {
    throw new ApiError(403, "Invalid project ownership permissions");
  }

  // Attach project information to request
  req.project = project;
  req.projectMembership = membership;
  req.projectRole = membership.role;

  next();
});
