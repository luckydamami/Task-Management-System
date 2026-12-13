import { z } from "zod";

import { ROLES } from "../constants/roles.js";

// ========================================
// REUSABLE VALIDATORS
// ========================================

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid MongoDB ObjectId");

const memberRoleSchema = z.enum([ROLES.MANAGER, ROLES.MEMBER]);

// ========================================
// 1. ADD MEMBER VALIDATION
// ========================================

export const addMemberSchema = z
  .object({
    email: z.string().trim().email("Invalid email address").toLowerCase(),

    role: memberRoleSchema.default(ROLES.MEMBER),
  })
  .strict();

// ========================================
// 2. UPDATE MEMBER ROLE VALIDATION
// ========================================

export const updateMemberRoleSchema = z
  .object({
    role: memberRoleSchema,
  })
  .strict();

// ========================================
// 3. PROJECT PARAMS VALIDATION
// ========================================

export const projectMemberParamsSchema = z
  .object({
    projectId: objectIdSchema,
  })
  .strict();

// ========================================
// 4. MEMBER PARAMS VALIDATION
// ========================================

export const memberParamsSchema = z
  .object({
    projectId: objectIdSchema,
    memberId: objectIdSchema,
  })
  .strict();
