import mongoose from "mongoose";

import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import User from "../models/User.js";
import Task from "../models/Task.js";

import ApiError from "../utils/ApiError.js";

import { ROLES } from "../constants/roles.js";

// ========================================
// 1. VERIFY PROJECT ACCESS
// ========================================

const ensureProjectAccess = async (projectId, userId) => {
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

  const isActualOwner = project.ownerId.equals(userId);
  const hasOwnerRole = membership.role === ROLES.OWNER;

  if (isActualOwner !== hasOwnerRole) {
    throw new ApiError(403, "Invalid project ownership permissions");
  }

  return {
    project,
    membership,
    role: membership.role,
  };
};

// ========================================
// 2. VERIFY PROJECT EDITABLE
// ========================================

const ensureProjectEditable = (project) => {
  if (project.status === "archived") {
    throw new ApiError(400, "Cannot modify members of an archived project");
  }
};

// ========================================
// 3. GET PROJECT MEMBERS
// ========================================

export const getProjectMembersService = async (projectId, userId) => {
  await ensureProjectAccess(projectId, userId);

  const members = await ProjectMember.find({
    projectId,
  })
    .populate("userId", "name email avatar isActive")
    .sort({ joinedAt: 1 })
    .lean();

  return {
    members,
    totalMembers: members.length,
  };
};

export const getAvailableUsersService = async (projectId) => {
  const members = await ProjectMember.distinct("userId", { projectId });
  return User.find({ isActive: true, _id: { $nin: members } })
    .select("name email")
    .sort({ name: 1, email: 1 })
    .lean();
};

// ========================================
// 4. ADD PROJECT MEMBER
// ========================================

export const addMemberService = async (
  projectId,
  currentUserId,
  memberData,
) => {
  const { project, role } = await ensureProjectAccess(projectId, currentUserId);

  ensureProjectEditable(project);

  if (![ROLES.OWNER, ROLES.MANAGER].includes(role)) {
    throw new ApiError(403, "You do not have permission to add members");
  }

  const { email, role: newRole = ROLES.MEMBER } = memberData;

  // Only manager and member roles can be assigned

  if (![ROLES.MANAGER, ROLES.MEMBER].includes(newRole)) {
    throw new ApiError(400, "Invalid member role");
  }

  // Manager can only add normal members

  if (role === ROLES.MANAGER && newRole !== ROLES.MEMBER) {
    throw new ApiError(403, "Managers can only add members");
  }

  if (memberData.name !== undefined) {
    return mongoose.connection.transaction(async (session) => {
      if (await User.exists({ email }).session(session)) {
        throw new ApiError(409, "Email already registered. Select the existing user.");
      }
      const user = new User({ name: memberData.name, email, password: memberData.password });
      await user.save({ session });
      const member = new ProjectMember({ projectId, userId: user._id, role: newRole });
      await member.save({ session });
      return member.populate({
        path: "userId",
        select: "name email avatar isActive",
        options: { session },
      });
    });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    isActive: true,
  });

  if (!user) {
    throw new ApiError(404, "Active user not found with this email");
  }

  if (project.ownerId.equals(user._id)) {
    throw new ApiError(400, "Project owner cannot be added again");
  }

  const existingMember = await ProjectMember.exists({
    projectId,
    userId: user._id,
  });

  if (existingMember) {
    throw new ApiError(409, "User is already a member of this project");
  }

  const member = await ProjectMember.create({
    projectId,
    userId: user._id,
    role: newRole,
  });

  return member.populate("userId", "name email avatar isActive");
};

// ========================================
// 5. REMOVE PROJECT MEMBER
// ========================================

export const removeMemberService = async (
  projectId,
  memberId,
  currentUserId,
) => {
  const { project, role } = await ensureProjectAccess(projectId, currentUserId);

  ensureProjectEditable(project);

  if (![ROLES.OWNER, ROLES.MANAGER].includes(role)) {
    throw new ApiError(403, "You do not have permission to remove members");
  }

  const session = await mongoose.startSession();

  let unassignedTasks = 0;

  try {
    await session.withTransaction(async () => {
      const member = await ProjectMember.findOne({
        _id: memberId,
        projectId,
      }).session(session);

      if (!member) {
        throw new ApiError(404, "Project member not found");
      }

      // Protect project owner

      if (
        member.role === ROLES.OWNER ||
        project.ownerId.equals(member.userId)
      ) {
        throw new ApiError(403, "Project owner cannot be removed");
      }

      // Manager can only remove normal members

      if (role === ROLES.MANAGER && member.role !== ROLES.MEMBER) {
        throw new ApiError(403, "Managers can only remove members");
      }

      // Unassign all tasks belonging to this member

      const result = await Task.updateMany(
        {
          projectId,
          assignedTo: member.userId,
        },
        {
          $set: {
            assignedTo: null,
          },
          $inc: {
            __v: 1,
          },
        },
        { session },
      );

      unassignedTasks = result.modifiedCount;

      // Remove project membership

      await ProjectMember.deleteOne(
        {
          _id: memberId,
          projectId,
        },
        { session },
      );
    });

    return {
      memberId,
      unassignedTasks,
    };
  } finally {
    await session.endSession();
  }
};

// ========================================
// 6. UPDATE PROJECT MEMBER ROLE
// ========================================

export const updateMemberRoleService = async (
  projectId,
  memberId,
  currentUserId,
  newRole,
) => {
  const { project, role } = await ensureProjectAccess(projectId, currentUserId);

  ensureProjectEditable(project);

  // Only owner can update member roles

  if (role !== ROLES.OWNER) {
    throw new ApiError(403, "Only project owner can update member roles");
  }

  // Validate new role

  if (![ROLES.MANAGER, ROLES.MEMBER].includes(newRole)) {
    throw new ApiError(400, "Invalid member role");
  }

  // Find project membership

  const member = await ProjectMember.findOne({
    _id: memberId,
    projectId,
  });

  if (!member) {
    throw new ApiError(404, "Project member not found");
  }

  // Protect project owner

  if (member.role === ROLES.OWNER || project.ownerId.equals(member.userId)) {
    throw new ApiError(403, "Project owner role cannot be changed");
  }

  // Update role only when required

  if (member.role !== newRole) {
    member.role = newRole;

    await member.save();
  }

  return member.populate("userId", "name email avatar isActive");
};
