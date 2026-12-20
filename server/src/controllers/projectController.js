import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import Task from "../models/Task.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
  createProjectService,
  deleteProjectService,
} from "../services/projectService.js";

// ========================================
// CREATE PROJECT
// POST /api/projects
// ========================================

export const createProject = asyncHandler(async (req, res) => {
  const project = await createProjectService(req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: "Project created successfully",
    data: {
      project,
      role: "owner",
    },
  });
});

// ========================================
// GET ALL USER PROJECTS
// GET /api/projects
// ========================================

export const getProjects = asyncHandler(async (req, res) => {
  const { page, limit, search, status, sort } = req.validatedQuery;

  // Find all memberships of logged-in user
  const memberships = await ProjectMember.find({
    userId: req.user._id,
  })
    .select("projectId role")
    .lean();

  const projectIds = memberships.map((membership) => membership.projectId);

  const roleMap = new Map(
    memberships.map((membership) => [
      membership.projectId.toString(),
      membership.role,
    ]),
  );

  const filter = {
    _id: { $in: projectIds },
  };

  // Status filter
  if (status) {
    filter.status = status;
  }

  // Search by project name or description
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      {
        name: {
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

  // Sorting
  const sortOptions = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    name: { name: 1, _id: 1 },
  };

  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .populate("ownerId", "name email avatar")
      .sort(sortOptions[sort])
      .skip(skip)
      .limit(limit)
      .lean(),

    Project.countDocuments(filter),
  ]);

  const counts = await Task.aggregate([
    { $match: { projectId: { $in: projects.map((project) => project._id) } } },
    {
      $group: {
        _id: "$projectId",
        totalTasks: { $sum: 1 },
        completedTasks: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
      },
    },
  ]);
  const countsByProject = new Map(counts.map((item) => [String(item._id), item]));
  const result = projects.map((project) => {
    const id = String(project._id);
    const stats = countsByProject.get(id);
    return {
      ...project,
      role: roleMap.get(id),
      totalTasks: stats?.totalTasks ?? 0,
      completedTasks: stats?.completedTasks ?? 0,
    };
  });

  res.status(200).json({
    success: true,
    message: "Projects fetched successfully",

    data: {
      projects: result,

      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    },
  });
});

// ========================================
// GET SINGLE PROJECT
// GET /api/projects/:projectId
// ========================================

export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.project._id)
    .populate("ownerId", "name email avatar")
    .lean();

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const [totalMembers, totalTasks, completedTasks] = await Promise.all([
    ProjectMember.countDocuments({
      projectId: project._id,
    }),

    Task.countDocuments({
      projectId: project._id,
    }),

    Task.countDocuments({
      projectId: project._id,
      status: "completed",
    }),
  ]);

  const progress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  res.status(200).json({
    success: true,
    message: "Project fetched successfully",

    data: {
      project,
      role: req.projectRole,

      statistics: {
        totalMembers,
        totalTasks,
        completedTasks,
        progress,
      },
    },
  });
});

// ========================================
// UPDATE PROJECT
// PATCH /api/projects/:projectId
// ========================================

export const updateProject = asyncHandler(async (req, res) => {
  const project = req.project;

  const startDate = req.body.startDate ?? project.startDate;

  const endDate =
    req.body.endDate !== undefined ? req.body.endDate : project.endDate;

  if (endDate && endDate < startDate) {
    throw new ApiError(400, "End date cannot be before start date");
  }

  const allowedFields = [
    "name",
    "description",
    "status",
    "startDate",
    "endDate",
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      project[field] = req.body[field];
    }
  }

  await project.save();

  res.status(200).json({
    success: true,
    message: "Project updated successfully",

    data: {
      project,
    },
  });
});

// ========================================
// DELETE PROJECT
// DELETE /api/projects/:projectId
// ========================================

export const deleteProject = asyncHandler(async (req, res) => {
  await deleteProjectService(req.project._id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Project deleted successfully",
  });
});
