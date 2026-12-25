import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import projectRoutes from "./routes/projectRoutes.js";
import { myTaskRouter } from "./routes/taskRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import ApiError from "./utils/ApiError.js";
import memberRoutes from "./routes/memberRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";

const app = express();

const production = process.env.NODE_ENV === "production";
if (production && !process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is required in production");
}
const client = new URL(process.env.CLIENT_URL || "http://localhost:5173");
if (production && client.protocol !== "https:") {
  throw new Error("Set CLIENT_URL to the HTTPS frontend origin");
}
const clientUrl = client.origin;
if (process.env.TRUST_PROXY_HOPS) {
  const hops = Number(process.env.TRUST_PROXY_HOPS);
  if (!Number.isSafeInteger(hops) || hops < 0) {
    throw new Error("TRUST_PROXY_HOPS must be a non-negative integer");
  }
  app.set("trust proxy", hops);
}

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  }),
);

// Origin check for browser mutation requests
app.use((req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];
  const origin = req.get("origin");

  if (!safeMethods.includes(req.method) && origin && origin !== clientUrl) {
    return next(new ApiError(403, "Origin not allowed"));
  }

  next();
});

// Body parsing middleware
app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
  }),
);

app.use(cookieParser());

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Flow-Pilot API is running",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Project routes
app.use("/api/projects", projectRoutes);

// Project member routes
app.use("/api/projects/:projectId/members", memberRoutes);

// My assigned tasks routes
app.use("/api/tasks", myTaskRouter);

// Task comment routes
app.use("/api/projects/:projectId/tasks/:taskId/comments", commentRoutes);

// Invalid route handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
