import { Router } from "express";
import { authController } from "./auth.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();

router.post("/signup", authController.register);
router.post("/login", authController.login);

router.get("/test", authenticate("organizer"), (req, res) => {
  res.send("Auth route is working!");
});

export const authRoutes = router;