import ApiError from "../utils/ApiError.js";

// Handle invalid routes
export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

// Global error handler
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || [];

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
    errors = [];
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Database validation failed";

    errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));
  }

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
    errors = [];
  }

  // Malformed JSON request
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body";
    errors = [];
  }

  // Mongoose optimistic concurrency error
  if (err.name === "VersionError") {
    statusCode = 409;
    message =
      "Task was modified by another request. Please refresh and try again";
    errors = [];
  }

  // Prevent leaking internal errors
  if (statusCode >= 500) {
    console.error(err);

    message = "Internal Server Error";
    errors = [];
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,

    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};
