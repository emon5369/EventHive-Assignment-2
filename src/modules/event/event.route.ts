import { Router } from "express";
import { eventController } from "./event.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
router.post("/", authenticate("organizer"), eventController.createEvent);
router.get("/", eventController.getEvents);
router.get("/:id", eventController.getEventById);
router.patch("/:id", authenticate("organizer"), eventController.updateEvent);
router.delete("/:id", authenticate("organizer"), eventController.deleteEvent);

export const eventRoutes = router;