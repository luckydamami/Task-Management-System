import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";
import initModels from "./config/initModels.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error("JWT_SECRET must be configured securely");
    }

    await connectDB();

    await initModels();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server Error:", error.message);

    process.exit(1);
  }
};

startServer();
