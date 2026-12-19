import mongoose from "mongoose";

import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";

import ApiError from "../utils/ApiError.js";

import { TASK_STATUS } from "../constants/taskConstants.js";

// ========================================
// 1. HELPER FUNCTIONS
// ========================================

const canManageTasks = (role) => {
  return ["owner", "manager"].includes(role);
};

const sameId = (firstId, secondId) => {
  return String(firstId) === String(secondId);
};

const ensureProjectEditable = (project) => {
  if (project.status === "archived") {
    throw new ApiError(400, "Cannot modify tasks in an archived project");
  }
};

const STATUS_TRANSITIONS = {
  [TASK_STATUS.TODO]: [TASK_STATUS.IN_PROGRESS],

  [TASK_STATUS.IN_PROGRESS]: [
    TASK_STATUS.TODO,
    TASK_STATUS.IN_REVIEW,
    TASK_STATUS.COMPLETED,
  ],

  [TASK_STATUS.IN_REVIEW]: [TASK_STATUS.IN_PROGRESS, TASK_STATUS.COMPLETED],

  [TASK_STATUS.COMPLETED]: [TASK_STATUS.IN_PROGRESS],
};

const validateStatusTransition = (currentStatus, newStatus) => {
  if (currentStatus === newStatus) {
    return;
  }

  const allowedStatuses = STATUS_TRANSITIONS[currentStatus] || [];

  if (!allowedStatuses.includes(newStatus)) {
    throw new ApiError(
      400,
      `Cannot change status from ${currentStatus} to ${newStatus}`,
    );
  }
};

// ========================================
// 2. VERIFY PROJECT ACCESS
// ========================================

export const ensureProjectAccess = async (projectId, userId) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const membership = await ProjectMember.findOne({
    projectId,
    userId,
  });

  if (!membership) {
    throw new ApiError(404, "Project not found");
  }

  return {
    project,
    membership,
    role: membership.role,
  };
};

// ========================================
// 3. VERIFY TASK ASSIGNEE
// ========================================

export const validateTaskAssignee = async (projectId, userId, assigningRole) => {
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
  if (assigningRole === "manager" && membership.role !== "member") {
    throw new ApiError(403, "Managers can only assign tasks to project members with the member role");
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
// 4. CREATE TASK
// ========================================

export const createTaskService = async (projectId, userId, taskData) => {
  const { project, role } = await ensureProjectAccess(projectId, userId);

  if (!canManageTasks(role)) {
    throw new ApiError(403, "You do not have permission to create tasks");
  }

  ensureProjectEditable(project);

  await validateTaskAssignee(projectId, taskData.assignedTo, role);

  const status = taskData.status ?? TASK_STATUS.TODO;

  const task = await Task.create({
    title: taskData.title,
    description: taskData.description,
    assignedTo: taskData.assignedTo,
    priority: taskData.priority,
    dueDate: taskData.dueDate,

    projectId,
    createdBy: userId,

    status,

    completedAt: status === TASK_STATUS.COMPLETED ? new Date() : null,
  });

  return task.populate([
    {
      path: "assignedTo",
      select: "name email avatar",
    },
    {
      path: "createdBy",
      select: "name email avatar",
    },
  ]);
};

// ========================================
// 5. BUILD TASK FILTERS
// ========================================

export const buildTaskFilter = (query = {}, currentUserId) => {
  const filter = {};

  const { search, status, priority, assignedTo, overdue } = query;

  // Search by title or description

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

  // Status filter

  if (status) {
    filter.status = status;
  }

  // Priority filter

  if (priority) {
    filter.priority = priority;
  }

  // Assigned user filter

  if (assignedTo === "me") {
    if (!currentUserId) {
      throw new ApiError(400, "Current user is required");
    }

    filter.assignedTo = currentUserId;
  } else if (assignedTo === "unassigned") {
    filter.assignedTo = null;
  } else if (assignedTo) {
    filter.assignedTo = assignedTo;
  }

  // Overdue filter

  const overdueCondition = {
    dueDate: {
      $ne: null,
      $lt: new Date(),
    },

    status: {
      $ne: TASK_STATUS.COMPLETED,
    },
  };

  if (overdue === true || overdue === "true") {
    filter.$and = [overdueCondition];
  }

  if (overdue === false || overdue === "false") {
    filter.$nor = [overdueCondition];
  }

  return filter;
};

// ========================================
// 6. TASK SORTING
// ========================================

const getTaskSort = (query = {}) => {
  const allowedFields = ["createdAt", "updatedAt", "dueDate", "title"];

  const sortBy = allowedFields.includes(query.sortBy)
    ? query.sortBy
    : "createdAt";

  const sortOrder = query.sortOrder === "asc" ? 1 : -1;

  return {
    [sortBy]: sortOrder,
    _id: sortOrder,
  };
};

// ========================================
// 7. GET TASKS WITH PAGINATION
// Internal helper — use authorized wrappers
// ========================================

const getTasksService = async (filter, query = {}) => {
  const { page = 1, limit = 10 } = query;

  const sort = getTaskSort(query);

  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email avatar")
      .populate("projectId", "name status")
      .sort(sort)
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
// 8. GET ALL PROJECT TASKS
// ========================================

export const getProjectTasksService = async (projectId, userId, query = {}) => {
  await ensureProjectAccess(projectId, userId);

  const filter = {
    ...buildTaskFilter(query, userId),
    projectId,
  };

  return getTasksService(filter, query);
};

// ========================================
// 9. GET SINGLE TASK
// ========================================

export const getTaskByIdService = async (projectId, taskId, userId) => {
  await ensureProjectAccess(projectId, userId);

  const task = await Task.findOne({
    _id: taskId,
    projectId,
  })
    .populate("assignedTo", "name email avatar")
    .populate("createdBy", "name email avatar")
    .populate("projectId", "name status");

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return task;
};

// ========================================
// 10. UPDATE TASK
// ========================================

export const updateTaskService = async (
  projectId,
  taskId,
  userId,
  taskData,
) => {
  const { project, role } = await ensureProjectAccess(projectId, userId);

  ensureProjectEditable(project);

  const task = await Task.findOne({
    _id: taskId,
    projectId,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const isManager = canManageTasks(role);

  const isAssignee = Boolean(
    task.assignedTo && sameId(task.assignedTo, userId),
  );

  // Members can only update their assigned
  // task's status.

  if (!isManager) {
    if (!isAssignee) {
      throw new ApiError(403, "You can only update your assigned tasks");
    }

    const allowedFields = ["status"];

    const invalidField = Object.keys(taskData).some(
      (field) => !allowedFields.includes(field),
    );

    if (invalidField) {
      throw new ApiError(403, "Members can only update task status");
    }
  }

  // Update task assignment

  if (taskData.assignedTo !== undefined) {
    await validateTaskAssignee(projectId, taskData.assignedTo, role);

    task.assignedTo = taskData.assignedTo;
  }

  // Update allowed fields

  const editableFields = ["title", "description", "priority", "dueDate"];

  for (const field of editableFields) {
    if (taskData[field] !== undefined) {
      task[field] = taskData[field];
    }
  }

  // Update status and completion timestamp

  if (taskData.status !== undefined) {
    validateStatusTransition(task.status, taskData.status);

    task.status = taskData.status;

    if (taskData.status === TASK_STATUS.COMPLETED) {
      task.completedAt = task.completedAt || new Date();
    } else {
      task.completedAt = null;
    }
  }

  await task.save();

  return task.populate([
    {
      path: "assignedTo",
      select: "name email avatar",
    },
    {
      path: "createdBy",
      select: "name email avatar",
    },
  ]);
};

// ========================================
// 11. UPDATE TASK STATUS
// ========================================

export const updateTaskStatusService = async (
  projectId,
  taskId,
  userId,
  newStatus,
) => {
  return updateTaskService(projectId, taskId, userId, {
    status: newStatus,
  });
};

// ========================================
// 12. DELETE TASK AND RELATED COMMENTS
// ========================================

export const deleteTaskService = async (taskId, projectId, userId) => {
  const { project, role } = await ensureProjectAccess(projectId, userId);

  if (!canManageTasks(role)) {
    throw new ApiError(403, "You do not have permission to delete tasks");
  }

  ensureProjectEditable(project);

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

      // Delete related comments

      await Comment.deleteMany({
        taskId: task._id,
      }).session(session);

      // Delete task

      await Task.deleteOne({
        _id: task._id,
        projectId,
      }).session(session);
    });

    return {
      taskId,
    };
  } finally {
    await session.endSession();
  }
};

// ========================================
// 13. GET MY ASSIGNED TASKS
// ========================================

export const getMyTasksService = async (userId, query = {}) => {
  const memberships = await ProjectMember.find({
    userId,
  })
    .select("projectId")
    .lean();

  const projectIds = memberships.map((membership) => membership.projectId);

  // My Tasks always belongs to current user

  const { assignedTo: ignoredAssignment, ...myTaskQuery } = query;

  const filter = {
    ...buildTaskFilter(myTaskQuery, userId),

    assignedTo: userId,

    projectId: {
      $in: projectIds,
    },
  };

  return getTasksService(filter, query);
};

// ========================================
// 14. ASSIGN OR UNASSIGN TASK
// ========================================

export const assignTaskService = async (
  projectId,
  taskId,
  userId,
  assignedTo,
) => {
  return updateTaskService(projectId, taskId, userId, { assignedTo });
};

// ========================================
// 15. GET TASK STATISTICS
// ========================================

export const getTaskStatsService = async (projectId, userId) => {
  await ensureProjectAccess(projectId, userId);

  const [result] = await Task.aggregate([
    {
      $match: {
        projectId: new mongoose.Types.ObjectId(projectId),
      },
    },
    {
      $group: {
        _id: null,

        totalTasks: { $sum: 1 },

        todo: {
          $sum: {
            $cond: [{ $eq: ["$status", TASK_STATUS.TODO] }, 1, 0],
          },
        },

        inProgress: {
          $sum: {
            $cond: [{ $eq: ["$status", TASK_STATUS.IN_PROGRESS] }, 1, 0],
          },
        },

        inReview: {
          $sum: {
            $cond: [{ $eq: ["$status", TASK_STATUS.IN_REVIEW] }, 1, 0],
          },
        },

        completed: {
          $sum: {
            $cond: [{ $eq: ["$status", TASK_STATUS.COMPLETED] }, 1, 0],
          },
        },

        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  {
                    $ne: [{ $ifNull: ["$dueDate", null] }, null],
                  },
                  { $lt: ["$dueDate", "$$NOW"] },
                  {
                    $ne: ["$status", TASK_STATUS.COMPLETED],
                  },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $project: { _id: 0 },
    },
  ]);

  const statistics = result || {
    totalTasks: 0,
    todo: 0,
    inProgress: 0,
    inReview: 0,
    completed: 0,
    overdue: 0,
  };

  return {
    ...statistics,

    progress:
      statistics.totalTasks === 0
        ? 0
        : Math.round((statistics.completed / statistics.totalTasks) * 100),
  };
};
