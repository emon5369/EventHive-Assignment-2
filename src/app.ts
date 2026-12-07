import express from "express";
import { globalErrorHandler } from "./middleware/error.middleware";
import { authRoutes } from "./modules/auth/auth.route";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.use("/api/v1/auth", authRoutes);

app.use(globalErrorHandler);

export default app;
