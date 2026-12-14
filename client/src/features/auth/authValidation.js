import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address")
  .toLowerCase();

// Login validation
export const loginSchema = z.object({
  email: emailSchema,

  password: z.string().min(1, "Password is required"),
});

// Registration validation
export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(60, "Name cannot exceed 60 characters"),

    email: emailSchema,

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "Password exceeds the allowed byte limit",
      ),

    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
