import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getMembersApi,
  addMemberApi,
  updateMemberRoleApi,
  removeMemberApi,
} from "../../api/memberApi.js";

// Normalize populated MongoDB references
const normalizeMember = (member, projectId) => {
  const user = member.userId;

  const populatedUser = user && typeof user === "object" ? user : null;

  return {
    ...member,
    projectId: member.projectId?._id ?? member.projectId ?? projectId,
    userId: populatedUser?._id ?? (typeof user === "string" ? user : null),
    name: populatedUser?.name ?? member.name ?? "Unknown user",
    email: populatedUser?.email ?? member.email ?? "",
    avatar: populatedUser?.avatar ?? member.avatar ?? null,
  };
};

// Extract backend error message
const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  (typeof error?.message === "string" && error.message) ||
  (typeof error === "string" && error) ||
  fallback;

// Fetch Project Members
export const fetchProjectMembers = createAsyncThunk(
  "members/fetchProjectMembers",
  async (projectId, { rejectWithValue }) => {
    try {
      const response = await getMembersApi(projectId);

      const members = response.data?.members;

      if (!Array.isArray(members)) {
        throw new Error("Invalid project members response");
      }

      return {
        projectId,
        members: members.map((member) => normalizeMember(member, projectId)),
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to fetch members"));
    }
  },
);

// Add Project Member
export const addProjectMember = createAsyncThunk(
  "members/addProjectMember",
  async ({ projectId, memberData }, { rejectWithValue }) => {
    try {
      const response = await addMemberApi(projectId, memberData);

      return normalizeMember(response.data.member, projectId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to add member"));
    }
  },
);

// Update Member Role
export const updateProjectMemberRole = createAsyncThunk(
  "members/updateProjectMemberRole",
  async ({ projectId, memberId, role }, { rejectWithValue }) => {
    try {
      const response = await updateMemberRoleApi(projectId, memberId, role);

      return normalizeMember(response.data.member, projectId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to update role"));
    }
  },
);

// Remove Project Member
export const removeProjectMember = createAsyncThunk(
  "members/removeProjectMember",
  async ({ projectId, memberId }, { rejectWithValue }) => {
    try {
      await removeMemberApi(projectId, memberId);

      return { projectId, memberId };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to remove member"));
    }
  },
);
