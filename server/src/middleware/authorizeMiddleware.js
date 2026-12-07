import ApiError from "../utils/ApiError.js";

import { ROLE_PERMISSIONS } from "../constants/permissions.js";

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.projectRole) {
      return next(new ApiError(403, "Project access denied"));
    }

    if (!allowedRoles.includes(req.projectRole)) {
      return next(new ApiError(403, "You do not have the required role"));
    }

    next();
  };
};

export const requirePermission = (permission) => {
  return (req, res, next) => {
    const role = req.projectRole;

    if (!role) {
      return next(new ApiError(403, "Project access denied"));
    }

    const permissions = ROLE_PERMISSIONS[role] || [];

    if (!permissions.includes(permission)) {
      return next(
        new ApiError(403, "You do not have permission to perform this action"),
      );
    }

    next();
  };
};
