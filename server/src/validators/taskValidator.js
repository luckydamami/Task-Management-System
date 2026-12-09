import { z } from "zod";

import { TASK_STATUS, TASK_PRIORITY } from "../constants/taskConstants.js";

// ==========================================
// REUSABLE FIELD SCHEMAS
// ==========================================

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid MongoDB ObjectId");

const titleSchema = z
  .string()
  .trim()
  .min(3, "Title must be at least 3 characters")
  .max(150, "Title cannot exceed 150 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description cannot exceed 2000 characters");

const statusSchema = z.enum(Object.values(TASK_STATUS));

const prioritySchema = z.enum(Object.values(TASK_PRIORITY));

const dueDateSchema = z
  .string()
  .datetime({ offset: true })
  .transform((value) => new Date(value))
  .nullable();

// ==========================================
// 1. CREATE TASK VALIDATION
// ==========================================

export const createTaskSchema = z
  .object({
    title: titleSchema,

    description: descriptionSchema.optional(),

    assignedTo: objectIdSchema.nullable().optional(),

    status: statusSchema.default(TASK_STATUS.TODO),

    priority: prioritySchema.default(TASK_PRIORITY.MEDIUM),

    dueDate: dueDateSchema.optional(),
  })
  .strict();

// ==========================================
// 2. UPDATE TASK VALIDATION
// ==========================================

export const updateTaskSchema = z
  .object({
    title: titleSchema.optional(),

    description: descriptionSchema.optional(),

    assignedTo: objectIdSchema.nullable().optional(),

    status: statusSchema.optional(),

    priority: prioritySchema.optional(),

    dueDate: dueDateSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });

// ==========================================
// 3. TASK FILTER & PAGINATION VALIDATION
// ==========================================

export const taskQuerySchema = z
  .object({
    search: z.string().trim().max(150).optional(),

    status: statusSchema.optional(),

    priority: prioritySchema.optional(),

    assignedTo: z
      .union([objectIdSchema, z.enum(["me", "unassigned"])])
      .optional(),

    overdue: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(10),

    sortBy: z
      .enum(["createdAt", "updatedAt", "dueDate", "title"])
      .default("createdAt"),

    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

// ==========================================
// 4. ROUTE PARAMS VALIDATION
// ==========================================

export const projectTaskParamsSchema = z
  .object({
    projectId: objectIdSchema,
  })
  .strict();

export const taskParamsSchema = z
  .object({
    projectId: objectIdSchema,
    taskId: objectIdSchema,
  })
  .strict();

// ==========================================
// 5. ASSIGN TASK VALIDATION
// ==========================================

export const assignTaskSchema = z
  .object({
    assignedTo: objectIdSchema.nullable(),
  })
  .strict();

// ==========================================
// 6. UPDATE TASK STATUS VALIDATION
// ==========================================

export const updateTaskStatusSchema = z
  .object({
    status: statusSchema,
  })
  .strict();

// ==========================================
// 7. MY TASKS QUERY VALIDATION
// ==========================================

export const myTaskQuerySchema = taskQuerySchema.omit({
  assignedTo: true,
});
