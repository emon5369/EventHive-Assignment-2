import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  const organizer_id = req.user?.id;
  const result = await eventService.createEventDb({
    ...req.body,
    organizer_id,
  });
  sendResponse(res, {
    statusCode: 201,
    message: "Event created successfully",
    data: result,
  });
};

const getEvents = async (req: Request, res: Response) => {
  const search = req.query.search as string | undefined;
  const result = await eventService.getEventsDb(search);
  sendResponse(res, {
    statusCode: 200,
    message: "Events retrieved successfully",
    data: result,
  });
};

const getEventById = async (req: Request, res: Response) => {
  const eventId = req.params.id;
  const result = await eventService.getEventByIdDb(eventId as string);
  sendResponse(res, {
    statusCode: 200,
    message: "Event retrieved successfully",
    data: result,
  });
};

const updateEvent = async (req: Request, res: Response) => {
  const eventId = req.params.id;
  const organizerId = req.user?.id;

  const result = await eventService.updateEventDb(eventId as string, organizerId, req.body);
  sendResponse(res, {
    statusCode: 200,
    message: "Event updated successfully",
    data: result,
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  const eventId = req.params.id;
  const organizerId = req.user?.id;

  const result = await eventService.deleteEventDb(eventId as string, organizerId);
  sendResponse(res, {
    statusCode: 200,
    message: "Event deleted successfully",
    data: result,
  });
}

export const eventController = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
