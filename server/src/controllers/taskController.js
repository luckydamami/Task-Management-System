import Task from "../models/Task.js";
import ProjectMember from "../models/ProjectMember.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

import { TASK_STATUS } from "../constants/taskConstants.js";

import {
  createTaskService,
  validateTaskAssignee,
  buildTaskFilter,
  getTasksService,
  updateTaskStatusService,
  deleteTaskService,
} from "../services/taskService.js";

// ========================================
// CREATE TASK
// ========================================

export const createTask = asyncHandler(async (req, res) => {
  const task = await createTaskService(req.project._id, req.user._id, req.body);

  await task.populate([
    {
      path: "assignedTo",
      select: "name email avatar",
    },
    {
      path: "createdBy",
      select: "name email avatar",
    },
  ]);

  res.status(201).json({
    success: true,
    message: "Task created successfully",

    data: {
      task,
    },
  });
});

// ========================================
// GET ALL PROJECT TASKS
// ========================================

export const getTasks = asyncHandler(async (req, res) => {
  const query = req.validatedQuery;

  const filter = {
    ...buildTaskFilter(query, req.user._id),

    projectId: req.project._id,
  };

  const result = await getTasksService(filter, query);

  res.status(200).json({
    success: true,
    message: "Tasks fetched successfully",
    data: result,
  });
});

// ========================================
// GET SINGLE TASK
// ========================================

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.task._id,
    projectId: req.project._id,
  })
    .populate("assignedTo", "name email avatar")
    .populate("createdBy", "name email avatar")
    .populate("projectId", "name status")
    .lean();

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const isOverdue = Boolean(
    task.dueDate &&
    task.dueDate < new Date() &&
    task.status !== TASK_STATUS.COMPLETED,
  );

  res.status(200).json({
    success: true,
    message: "Task fetched successfully",

    data: {
      task: {
        ...task,
        isOverdue,
      },
    },
  });
});

// ========================================
// UPDATE TASK DETAILS
// ========================================

export const updateTask = asyncHandler(async (req, res) => {
  const task = req.task;

  const allowedFields = ["title", "description", "priority", "dueDate"];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      task[field] = req.body[field];
    }
  }

  await task.save();

  res.status(200).json({
    success: true,
    message: "Task updated successfully",

    data: {
      task,
    },
  });
});

// ========================================
// ASSIGN TASK
// ========================================

export const assignTask = asyncHandler(async (req, res) => {
  const { assignedTo } = req.body;

  await validateTaskAssignee(req.project._id, assignedTo);

  req.task.assignedTo = assignedTo;

  await req.task.save();

  await req.task.populate("assignedTo", "name email avatar");

  res.status(200).json({
    success: true,

    message: assignedTo
      ? "Task assigned successfully"
      : "Task unassigned successfully",

    data: {
      task: req.task,
    },
  });
});

// ========================================
// UPDATE TASK STATUS
// ========================================

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await updateTaskStatusService(req.task, req.body.status);

  res.status(200).json({
    success: true,
    message: "Task status updated successfully",

    data: {
      task,
    },
  });
});

// ========================================
// DELETE TASK
// ========================================

export const deleteTask = asyncHandler(async (req, res) => {
  await deleteTaskService(req.task._id, req.project._id);

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
});

// ========================================
// GET MY ASSIGNED TASKS
// ========================================

export const getMyTasks = asyncHandler(async (req, res) => {
  const query = req.validatedQuery;

  const memberships = await ProjectMember.find({
    userId: req.user._id,
  })
    .select("projectId")
    .lean();

  const projectIds = memberships.map((membership) => membership.projectId);

  const filter = {
    ...buildTaskFilter(query, req.user._id),

    assignedTo: req.user._id,

    projectId: {
      $in: projectIds,
    },
  };

  const result = await getTasksService(filter, query);

  res.status(200).json({
    success: true,
    message: "Assigned tasks fetched successfully",
    data: result,
  });
});

// ========================================
// GET PROJECT TASK STATISTICS
// ========================================

export const getTaskStatistics = asyncHandler(async (req, res) => {
  const projectId = req.project._id;

  const [result] = await Task.aggregate([
    {
      $match: {
        projectId,
      },
    },

    {
      $group: {
        _id: null,

        totalTasks: {
          $sum: 1,
        },

        todo: {
          $sum: {
            $cond: [
              {
                $eq: ["$status", TASK_STATUS.TODO],
              },
              1,
              0,
            ],
          },
        },

        inProgress: {
          $sum: {
            $cond: [
              {
                $eq: ["$status", TASK_STATUS.IN_PROGRESS],
              },
              1,
              0,
            ],
          },
        },

        inReview: {
          $sum: {
            $cond: [
              {
                $eq: ["$status", TASK_STATUS.IN_REVIEW],
              },
              1,
              0,
            ],
          },
        },

        completed: {
          $sum: {
            $cond: [
              {
                $eq: ["$status", TASK_STATUS.COMPLETED],
              },
              1,
              0,
            ],
          },
        },

        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  {
                    $ne: [
                      {
                        $ifNull: ["$dueDate", null],
                      },
                      null,
                    ],
                  },
                  {
                    $lt: ["$dueDate", "$$NOW"],
                  },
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
      $project: {
        _id: 0,
      },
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

  const progress =
    statistics.totalTasks === 0
      ? 0
      : Math.round((statistics.completed / statistics.totalTasks) * 100);

  res.status(200).json({
    success: true,
    message: "Task statistics fetched successfully",

    data: {
      ...statistics,
      progress,
    },
  });
});
