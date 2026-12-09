import asyncHandler from "../utils/asyncHandler.js";

import { TASK_STATUS } from "../constants/taskConstants.js";

import {
  createTaskService,
  getProjectTasksService,
  getTaskByIdService,
  updateTaskService,
  assignTaskService,
  updateTaskStatusService,
  deleteTaskService,
  getMyTasksService,
  getTaskStatsService,
} from "../services/taskService.js";

// ========================================
// 1. CREATE TASK
// ========================================

export const createTask = asyncHandler(async (req, res) => {
  const task = await createTaskService(req.project._id, req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: { task },
  });
});

// ========================================
// 2. GET ALL PROJECT TASKS
// ========================================

export const getTasks = asyncHandler(async (req, res) => {
  const result = await getProjectTasksService(
    req.project._id,
    req.user._id,
    req.validatedQuery,
  );

  res.status(200).json({
    success: true,
    message: "Tasks fetched successfully",
    data: result,
  });
});

// ========================================
// 3. GET SINGLE TASK
// ========================================

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await getTaskByIdService(
    req.project._id,
    req.task._id,
    req.user._id,
  );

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
        ...task.toObject(),
        isOverdue,
      },
    },
  });
});

// ========================================
// 4. UPDATE TASK DETAILS
// ========================================

export const updateTask = asyncHandler(async (req, res) => {
  const task = await updateTaskService(
    req.project._id,
    req.task._id,
    req.user._id,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: { task },
  });
});

// ========================================
// 5. ASSIGN OR UNASSIGN TASK
// ========================================

export const assignTask = asyncHandler(async (req, res) => {
  const { assignedTo } = req.body;

  const task = await assignTaskService(
    req.project._id,
    req.task._id,
    req.user._id,
    assignedTo,
  );

  res.status(200).json({
    success: true,
    message: assignedTo
      ? "Task assigned successfully"
      : "Task unassigned successfully",
    data: { task },
  });
});

// ========================================
// 6. UPDATE TASK STATUS
// ========================================

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await updateTaskStatusService(
    req.project._id,
    req.task._id,
    req.user._id,
    req.body.status,
  );

  res.status(200).json({
    success: true,
    message: "Task status updated successfully",
    data: { task },
  });
});

// ========================================
// 7. DELETE TASK
// ========================================

export const deleteTask = asyncHandler(async (req, res) => {
  await deleteTaskService(req.task._id, req.project._id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
});

// ========================================
// 8. GET MY ASSIGNED TASKS
// ========================================

export const getMyTasks = asyncHandler(async (req, res) => {
  const result = await getMyTasksService(req.user._id, req.validatedQuery);

  res.status(200).json({
    success: true,
    message: "Assigned tasks fetched successfully",
    data: result,
  });
});

// ========================================
// 9. GET PROJECT TASK STATISTICS
// ========================================

export const getTaskStatistics = asyncHandler(async (req, res) => {
  const statistics = await getTaskStatsService(req.project._id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Task statistics fetched successfully",
    data: statistics,
  });
});
