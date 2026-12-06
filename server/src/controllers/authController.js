import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

import generateToken, { getCookieOptions } from "../utils/generateToken.js";

// ========================================
// REGISTER USER
// POST /api/auth/register
// ========================================

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "Email already registered");
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  generateToken(res, user._id);

  res.status(201).json({
    success: true,
    message: "User registered successfully",

    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
    },
  });
});

// ========================================
// LOGIN USER
// POST /api/auth/login
// ========================================

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    email,
  }).select("+password");

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    throw new ApiError(401, "Invalid email or password");
  }

  generateToken(res, user._id);

  res.status(200).json({
    success: true,
    message: "Login successful",

    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
    },
  });
});

// ========================================
// LOGOUT USER
// POST /api/auth/logout
// ========================================

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token", getCookieOptions());

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
});

// ========================================
// GET CURRENT USER
// GET /api/auth/me
// ========================================

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "User fetched successfully",

    data: {
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        avatar: req.user.avatar,
        createdAt: req.user.createdAt,
      },
    },
  });
});
