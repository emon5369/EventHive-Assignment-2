import app from "./app";
import { initDb } from "./config/db";
import config from "./config/env";

const startServer = async () => {
  try {
    await initDb();

    app.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exitCode = 1;
  }
};

void startServer();
