
import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { startAlertJob } from "./jobs/alerts.js";

const PORT = process.env.PORT || 5000;

const requiredEnv = ["JWT_SECRET", "MONGODB_URI"];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`${key} is missing from environment variables`);
  }
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters");
}

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`InventreXX API running on port ${PORT}`);

      try {
        startAlertJob();
        console.log("Alert job started successfully");
      } catch (error) {
        console.error("Alert job failed:", error);
      }
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
