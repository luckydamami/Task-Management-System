import { z } from "zod";

import { PROJECT_STATUS } from "../../constants/projectConstants.js";

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Project name must contain at least 3 characters")
    .max(100, "Project name cannot exceed 100 characters"),

  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters"),

  endDate: z.union([z.literal(""), z.iso.date("Enter a valid deadline date")]),

  status: z.enum([
    PROJECT_STATUS.PLANNING,
    PROJECT_STATUS.IN_PROGRESS,
    PROJECT_STATUS.COMPLETED,
    PROJECT_STATUS.ON_HOLD,
    PROJECT_STATUS.ARCHIVED,
  ]),
});
