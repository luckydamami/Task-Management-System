import { z } from "zod";

import { TASK_STATUS, TASK_PRIORITY } from "../constants/taskConstants.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid MongoDB ObjectId");

const statusSchema = z.enum(Object.values(TASK_STATUS));

const prioritySchema = z.enum(Object.values(TASK_PRIORITY));

const dateSchema = z
  .string()
  .datetime({ offset: true })
  .transform((value) => new Date(value));

const taskFields = {
  title: z
    .string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(150),

  description: z.string().trim().max(2000).optional(),

  priority: prioritySchema.optional(),

  dueDate: dateSchema.nullable().optional(),
};

// Create Task
export const createTaskSchema = z
  .object({
    ...taskFields,

    assignedTo: objectIdSchema.nullable().optional(),
  })
  .strict();

// Update Task Details
export const updateTaskSchema = z
  .object(taskFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

// Assign or Unassign Task
export const assignTaskSchema = z
  .object({
    assignedTo: objectIdSchema.nullable(),
  })
  .strict();

// Update Task Status
export const updateTaskStatusSchema = z
  .object({
    status: statusSchema,
  })
  .strict();

// Task Listing Query
export const taskQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(10000).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    search: z.string().trim().max(100).default(""),

    status: statusSchema.optional(),

    priority: prioritySchema.optional(),

    assignedTo: z
      .union([objectIdSchema, z.literal("me"), z.literal("unassigned")])
      .optional(),

    overdue: z.enum(["true", "false"]).optional(),

    sort: z.enum(["newest", "oldest", "due-date", "title"]).default("newest"),
  })
  .strict();

// My Tasks Query
export const myTaskQuerySchema = taskQuerySchema.omit({
  assignedTo: true,
});
