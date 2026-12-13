import asyncHandler from "../utils/asyncHandler.js";

import {
  getTaskCommentsService,
  createCommentService,
  updateCommentService,
  deleteCommentService,
} from "../services/commentService.js";

// ========================================
// 1. GET TASK COMMENTS
// ========================================

export const getTaskComments = asyncHandler(async (req, res) => {
  const result = await getTaskCommentsService(
    req.project._id,
    req.task._id,
    req.user._id,
    req.validatedQuery,
  );

  res.status(200).json({
    success: true,
    message: "Comments fetched successfully",
    data: result,
  });
});

// ========================================
// 2. CREATE COMMENT
// ========================================

export const createComment = asyncHandler(async (req, res) => {
  const comment = await createCommentService(
    req.project._id,
    req.task._id,
    req.user._id,
    req.body,
  );

  res.status(201).json({
    success: true,
    message: "Comment added successfully",
    data: { comment },
  });
});

// ========================================
// 3. UPDATE COMMENT
// ========================================

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await updateCommentService(
    req.project._id,
    req.task._id,
    req.params.commentId,
    req.user._id,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: "Comment updated successfully",
    data: { comment },
  });
});

// ========================================
// 4. DELETE COMMENT
// ========================================

export const deleteComment = asyncHandler(async (req, res) => {
  await deleteCommentService(
    req.project._id,
    req.task._id,
    req.params.commentId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully",
  });
});
