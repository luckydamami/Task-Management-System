import { z } from "zod";

import { registerSchema } from "../auth/authValidation.js";
import { PROJECT_ROLE } from "../../constants/memberConstants.js";

const roleSchema = z.enum([PROJECT_ROLE.MANAGER, PROJECT_ROLE.MEMBER]);

export const addMemberSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .toLowerCase(),

  role: roleSchema,
});

export const newMemberSchema = addMemberSchema.extend({
  name: registerSchema.shape.name,
  password: registerSchema.shape.password,
});

export const updateMemberRoleSchema = z.object({
  role: roleSchema,
});
