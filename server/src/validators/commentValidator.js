import { z } from "zod";

// ========================================
// REUSABLE VALIDATORS
// ========================================

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid MongoDB ObjectId");

const contentSchema = z
  .string()
  .trim()
  .min(1, "Comment cannot be empty")
  .max(1000, "Comment cannot exceed 1000 characters");

// ========================================
// 1. CREATE COMMENT VALIDATION
// ========================================

export const createCommentSchema = z
  .object({
    content: contentSchema,
  })
  .strict();

// ========================================
// 2. UPDATE COMMENT VALIDATION
// ========================================

export const updateCommentSchema = z
  .object({
    content: contentSchema,
  })
  .strict();

// ========================================
// 3. COMMENT QUERY VALIDATION
// ========================================

export const commentQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .strict();

// ========================================
// 4. TASK COMMENT PARAMS VALIDATION
// ========================================

export const taskCommentParamsSchema = z
  .object({
    projectId: objectIdSchema,
    taskId: objectIdSchema,
  })
  .strict();

// ========================================
// 5. SINGLE COMMENT PARAMS VALIDATION
// ========================================

export const commentParamsSchema = z
  .object({
    projectId: objectIdSchema,
    taskId: objectIdSchema,
    commentId: objectIdSchema,
  })
  .strict();
