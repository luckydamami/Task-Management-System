import asyncHandler from "../utils/asyncHandler.js";

import {
  getProjectMembersService,
  getAvailableUsersService,
  addMemberService,
  updateMemberRoleService,
  removeMemberService,
} from "../services/memberService.js";

export const getAvailableUsers = asyncHandler(async (req, res) => {
  const users = await getAvailableUsersService(req.project._id);
  res.json({ success: true, data: { users } });
});

// ========================================
// 1. GET PROJECT MEMBERS
// ========================================

export const getProjectMembers = asyncHandler(async (req, res) => {
  const result = await getProjectMembersService(req.project._id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Project members fetched successfully",
    data: result,
  });
});

// ========================================
// 2. ADD MEMBER
// ========================================

export const addMember = asyncHandler(async (req, res) => {
  const member = await addMemberService(
    req.project._id,
    req.user._id,
    req.body,
  );

  res.status(201).json({
    success: true,
    message: "Member added successfully",
    data: { member },
  });
});

// ========================================
// 3. UPDATE MEMBER ROLE
// ========================================

export const updateMemberRole = asyncHandler(async (req, res) => {
  const member = await updateMemberRoleService(
    req.project._id,
    req.params.memberId,
    req.user._id,
    req.body.role,
  );

  res.status(200).json({
    success: true,
    message: "Member role updated successfully",
    data: { member },
  });
});

// ========================================
// 4. REMOVE MEMBER
// ========================================

export const removeMember = asyncHandler(async (req, res) => {
  const result = await removeMemberService(
    req.project._id,
    req.params.memberId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: "Member removed successfully",
    data: result,
  });
});
