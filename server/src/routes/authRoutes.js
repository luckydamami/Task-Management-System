import express from "express";

import {
  register,
  login,
  logout,
  getCurrentUser,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

import validate from "../middleware/validateMiddleware.js";

import {
  loginLimiter,
  registerLimiter,
} from "../middleware/rateLimitMiddleware.js";

import { registerSchema, loginSchema } from "../validators/authValidator.js";

const router = express.Router();

router.post("/register", registerLimiter, validate(registerSchema), register);

router.post("/login", loginLimiter, validate(loginSchema), login);

router.post("/logout", logout);

router.get("/me", protect, getCurrentUser);

export default router;
