import mongoose from "mongoose";

export const DEV_DB = "flowpilot_dev";

const connectDB = async () => {
  const { NODE_ENV, MONGODB_URI } = process.env;

  if (!["development", "production"].includes(NODE_ENV)) {
    throw new Error("Invalid or missing NODE_ENV");
  }

  const dbName = NODE_ENV === "development" ? DEV_DB : "taskflow_DB";

  if (!MONGODB_URI || !URL.canParse(MONGODB_URI)) {
    throw new Error("Invalid or missing MONGODB_URI");
  }

  const uri = new URL(MONGODB_URI);

  if (
    !["mongodb+srv:", "mongodb:"].includes(uri.protocol) ||
    uri.pathname !== "/" + dbName
  ) {
    throw new Error("Expected database: " + dbName);
  }

  await mongoose.connect(MONGODB_URI, {
    dbName,
    serverSelectionTimeoutMS: 10000,
  });

  if (mongoose.connection.name !== dbName) {
    await mongoose.disconnect();
    throw new Error("Unexpected database connection");
  }

  console.log("MongoDB Connected Successfully!");
  console.log("Database Name:", dbName);
};

export default connectDB;
