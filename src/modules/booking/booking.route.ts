import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

router.post("/", authenticate("organizer", "attendee"), bookingController.bookingTicket);
router.get("/", authenticate("organizer", "attendee"), bookingController.getBookings);
router.patch("/:id/cancel", authenticate("organizer", "attendee"), bookingController.cancelBooking);

export const bookingRoutes = router;