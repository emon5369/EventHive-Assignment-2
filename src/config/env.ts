import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const config = {
  port: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL || "",
};

export default config;