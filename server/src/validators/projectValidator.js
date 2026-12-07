import { z } from "zod";

const projectStatuses = [
  "planning",
  "in-progress",
  "completed",
  "on-hold",
  "archived",
];

const dateSchema = z
  .string()
  .datetime({ offset: true })
  .transform((value) => new Date(value));

const projectFields = {
  name: z
    .string()
    .trim()
    .min(3, "Project name must contain at least 3 characters")
    .max(100),

  description: z.string().trim().max(1000).optional(),

  status: z.enum(projectStatuses).optional(),

  startDate: dateSchema.optional(),

  endDate: dateSchema.nullable().optional(),
};

// Create Project Validation
export const createProjectSchema = z
  .object(projectFields)
  .strict()
  .refine(
    (data) => {
      const startDate = data.startDate || new Date();

      return !data.endDate || data.endDate >= startDate;
    },
    {
      message: "End date cannot be before start date",
      path: ["endDate"],
    },
  );

// Update Project Validation
export const updateProjectSchema = z
  .object(projectFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

// Project Listing Query Validation
export const projectQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(10000).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    search: z.string().trim().max(100).default(""),

    status: z.enum(projectStatuses).optional(),

    sort: z.enum(["newest", "oldest", "name"]).default("newest"),
  })
  .strict();
