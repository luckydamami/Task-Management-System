import { z } from "zod";

import { TASK_STATUS, TASK_PRIORITY } from "../../constants/taskConstants.js";

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Task title must contain at least 3 characters")
    .max(150, "Task title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters"),

  status: z.enum(Object.values(TASK_STATUS)),

  priority: z.enum(Object.values(TASK_PRIORITY)),

  assignedTo: z.string(),

  dueDate: z
    .string()
    .refine(
      (value) =>
        value === "" ||
        (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))),
      "Please enter a valid due date",
    ),
});
