import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const bookingTicket = async (req: Request, res: Response) => {
  const attendeeId = req.user?.id;
  const result = await bookingService.bookTicket(attendeeId, req.body);

  sendResponse(res, {
    statusCode: 200,
    message: "Tickets booked successfully",
    data: result,
  });
};

const getBookings = async (req: Request, res: Response) => {
  const attendeeId = req.user?.id;
  const result = await bookingService.getBookings(attendeeId);

  sendResponse(res, {
    statusCode: 200,
    message: "Bookings retrieved successfully",
    data: result,
  });
}

const cancelBooking = async (req: Request, res: Response) => {
  const attendeeId = req.user?.id;
  const bookingId = req.params.id;

  const result = await bookingService.cancelBooking(bookingId as string, attendeeId);

  sendResponse(res, {
    statusCode: 200,
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingController = {
  bookingTicket,
  getBookings,
  cancelBooking,
};
