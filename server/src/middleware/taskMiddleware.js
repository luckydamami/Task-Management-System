import mongoose from "mongoose";

import Task from "../models/Task.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

import { PERMISSIONS, ROLE_PERMISSIONS } from "../constants/permissions.js";

export const requireProjectTask = asyncHandler(async (req, res, next) => {
  const { taskId } = req.params;

  if (!mongoose.isObjectIdOrHexString(taskId)) {
    throw new ApiError(400, "Invalid task ID");
  }

  if (!req.project) {
    throw new ApiError(403, "Project access denied");
  }

  const task = await Task.findOne({
    _id: taskId,
    projectId: req.project._id,
  });

  if (!task) {
    throw new ApiError(404, "Task not found in this project");
  }

  req.task = task;

  next();
});

export const canUpdateTaskStatus = (req, res, next) => {
  const permissions = ROLE_PERMISSIONS[req.projectRole] || [];

  if (!req.task || !req.user) {
    return next(new ApiError(403, "Task access denied"));
  }

  // Owner and Manager can update any task
  if (permissions.includes(PERMISSIONS.UPDATE_TASK)) {
    return next();
  }

  // Member can update own assigned task status
  const canUpdateOwnStatus = permissions.includes(
    PERMISSIONS.UPDATE_OWN_TASK_STATUS,
  );

  const isAssignedUser = req.task.assignedTo?.equals(req.user._id);

  if (canUpdateOwnStatus && isAssignedUser) {
    return next();
  }

  return next(new ApiError(403, "You can only update tasks assigned to you"));
};
