import Comment from "../models/Comment.js";
import Task from "../models/Task.js";

import ApiError from "../utils/ApiError.js";

import { ROLES } from "../constants/roles.js";

import { ensureProjectAccess } from "./taskService.js";

// ========================================
// 1. VERIFY TASK ACCESS
// ========================================

const ensureTaskAccess = async (projectId, taskId, userId) => {
  const access = await ensureProjectAccess(projectId, userId);

  const task = await Task.findOne({
    _id: taskId,
    projectId,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return {
    ...access,
    task,
  };
};

// ========================================
// 2. VERIFY PROJECT EDITABLE
// ========================================

const ensureProjectEditable = (project) => {
  if (project.status === "archived") {
    throw new ApiError(400, "Cannot modify comments in an archived project");
  }
};

// ========================================
// 3. GET TASK COMMENTS
// ========================================

export const getTaskCommentsService = async (
  projectId,
  taskId,
  userId,
  query = {},
) => {
  await ensureTaskAccess(projectId, taskId, userId);

  const { page = 1, limit = 10 } = query;

  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    Comment.find({ taskId })
      .populate("userId", "name email avatar")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Comment.countDocuments({ taskId }),
  ]);

  return {
    comments,

    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

// ========================================
// 4. CREATE COMMENT
// ========================================

export const createCommentService = async (
  projectId,
  taskId,
  userId,
  commentData,
) => {
  const { project } = await ensureTaskAccess(projectId, taskId, userId);

  ensureProjectEditable(project);

  const comment = await Comment.create({
    taskId,
    userId,
    content: commentData.content,
  });

  return comment.populate("userId", "name email avatar");
};

// ========================================
// 5. UPDATE COMMENT
// ========================================

export const updateCommentService = async (
  projectId,
  taskId,
  commentId,
  userId,
  commentData,
) => {
  const { project } = await ensureTaskAccess(projectId, taskId, userId);

  ensureProjectEditable(project);

  const comment = await Comment.findOne({
    _id: commentId,
    taskId,
  });

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  // Only comment author can edit

  if (!comment.userId.equals(userId)) {
    throw new ApiError(403, "You can only edit your own comments");
  }

  comment.content = commentData.content;

  await comment.save();

  return comment.populate("userId", "name email avatar");
};

// ========================================
// 6. DELETE COMMENT
// ========================================

export const deleteCommentService = async (
  projectId,
  taskId,
  commentId,
  userId,
) => {
  const { project, role } = await ensureTaskAccess(projectId, taskId, userId);

  ensureProjectEditable(project);

  const comment = await Comment.findOne({
    _id: commentId,
    taskId,
  });

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const isAuthor = comment.userId.equals(userId);

  const isOwner = role === ROLES.OWNER;

  if (!isAuthor && !isOwner) {
    throw new ApiError(
      403,
      "You do not have permission to delete this comment",
    );
  }

  await comment.deleteOne();

  return { commentId };
};
