import mongoose from "mongoose";

import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import ProjectMember from "../models/ProjectMember.js";

import ApiError from "../utils/ApiError.js";

import { TASK_STATUS } from "../constants/taskConstants.js";

// ========================================
// VERIFY TASK ASSIGNEE
// ========================================

export const validateTaskAssignee = async (projectId, userId) => {
  if (userId === null || userId === undefined) {
    return;
  }

  const membership = await ProjectMember.findOne({
    projectId,
    userId,
  });

  if (!membership) {
    throw new ApiError(400, "Assigned user must be a member of this project");
  }

  const user = await User.findOne({
    _id: userId,
    isActive: true,
  });

  if (!user) {
    throw new ApiError(400, "Assigned user is unavailable");
  }
};

// ========================================
// CREATE TASK
// ========================================

export const createTaskService = async (projectId, userId, taskData) => {
  await validateTaskAssignee(projectId, taskData.assignedTo);

  const task = await Task.create({
    ...taskData,
    projectId,
    createdBy: userId,
    status: TASK_STATUS.TODO,
  });

  return task;
};

// ========================================
// BUILD TASK FILTERS
// ========================================

export const buildTaskFilter = (query, currentUserId) => {
  const filter = {};

  const { search, status, priority, assignedTo, overdue } = query;

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      {
        title: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
      {
        description: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
    ];
  }

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  if (assignedTo === "me") {
    filter.assignedTo = currentUserId;
  } else if (assignedTo === "unassigned") {
    filter.assignedTo = null;
  } else if (assignedTo) {
    filter.assignedTo = assignedTo;
  }

  const overdueCondition = {
    dueDate: {
      $ne: null,
      $lt: new Date(),
    },
    status: {
      $ne: TASK_STATUS.COMPLETED,
    },
  };

  if (overdue === "true") {
    filter.$and = [overdueCondition];
  }

  if (overdue === "false") {
    filter.$nor = [overdueCondition];
  }

  return filter;
};

// ========================================
// GET TASKS WITH PAGINATION
// ========================================

export const getTasksService = async (filter, query) => {
  const { page, limit, sort } = query;

  const sortOptions = {
    newest: {
      createdAt: -1,
      _id: -1,
    },

    oldest: {
      createdAt: 1,
      _id: 1,
    },

    "due-date": {
      dueDate: 1,
      _id: 1,
    },

    title: {
      title: 1,
      _id: 1,
    },
  };

  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email avatar")
      .populate("projectId", "name status")
      .sort(sortOptions[sort])
      .skip(skip)
      .limit(limit)
      .lean(),

    Task.countDocuments(filter),
  ]);

  const now = new Date();

  const result = tasks.map((task) => ({
    ...task,

    isOverdue: Boolean(
      task.dueDate &&
      task.dueDate < now &&
      task.status !== TASK_STATUS.COMPLETED,
    ),
  }));

  return {
    tasks: result,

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
// UPDATE TASK STATUS
// ========================================

export const updateTaskStatusService = async (task, newStatus) => {
  task.status = newStatus;

  if (newStatus === TASK_STATUS.COMPLETED) {
    task.completedAt = task.completedAt || new Date();
  } else {
    task.completedAt = null;
  }

  await task.save();

  return task;
};

// ========================================
// DELETE TASK AND RELATED COMMENTS
// ========================================

export const deleteTaskService = async (taskId, projectId) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const task = await Task.findOne({
        _id: taskId,
        projectId,
      }).session(session);

      if (!task) {
        throw new ApiError(404, "Task not found");
      }

      await Comment.deleteMany({
        taskId: task._id,
      }).session(session);

      await Task.deleteOne({
        _id: task._id,
        projectId,
      }).session(session);
    });
  } finally {
    await session.endSession();
  }
};
