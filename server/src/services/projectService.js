import mongoose from "mongoose";

import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import Task from "../models/Task.js";
import Comment from "../models/Comment.js";

import ApiError from "../utils/ApiError.js";
import { ROLES } from "../constants/roles.js";

// ========================================
// CREATE PROJECT WITH OWNER MEMBERSHIP
// ========================================

export const createProjectService = async (userId, projectData) => {
  const session = await mongoose.startSession();

  let createdProject;

  try {
    await session.withTransaction(async () => {
      const project = new Project({
        ...projectData,
        ownerId: userId,
      });

      if (project.endDate && project.endDate < project.startDate) {
        throw new ApiError(400, "End date cannot be before start date");
      }

      await project.save({ session });

      await ProjectMember.create(
        [
          {
            projectId: project._id,
            userId,
            role: ROLES.OWNER,
          },
        ],
        { session },
      );

      createdProject = project;
    });

    return createdProject;
  } finally {
    await session.endSession();
  }
};

// ========================================
// DELETE PROJECT AND RELATED DATA
// ========================================

export const deleteProjectService = async (projectId, userId) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const project = await Project.findOne({
        _id: projectId,
        ownerId: userId,
      }).session(session);

      if (!project) {
        throw new ApiError(404, "Project not found");
      }

      const membership = await ProjectMember.findOne({
        projectId,
        userId,
        role: ROLES.OWNER,
      }).session(session);

      if (!membership) {
        throw new ApiError(403, "Project ownership permission required");
      }

      // Find all tasks belonging to this project
      const tasks = await Task.find({
        projectId,
      })
        .select("_id")
        .session(session)
        .lean();

      const taskIds = tasks.map((task) => task._id);

      // Delete related comments
      await Comment.deleteMany({
        taskId: { $in: taskIds },
      }).session(session);

      // Delete project tasks
      await Task.deleteMany({
        projectId,
      }).session(session);

      // Delete project memberships
      await ProjectMember.deleteMany({
        projectId,
      }).session(session);

      // Delete project
      await Project.deleteOne({
        _id: projectId,
        ownerId: userId,
      }).session(session);
    });
  } finally {
    await session.endSession();
  }
};
