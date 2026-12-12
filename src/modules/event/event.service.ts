import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import type { CreateEventInput } from "./event.interface";

const createEventDb = async (payload: CreateEventInput) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    !total_seats ||
    !price ||
    !organizer_id
  ) {
    throw new AppError(
      400,
      "Missing required fields: title, description, category, date, location, total_seats and price are required",
    );
  }

  const available_seats = total_seats;

  const result = await pool.query(
    `
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *;
      `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );
  return result.rows[0];
};

const getEventsDb = async (search?: string) => {
  let query = "SELECT * FROM events ORDER BY created_at DESC";
  let params: string[] = [];

  if (search) {
    query = `SELECT * FROM events 
    WHERE title ILIKE $1 OR description ILIKE $1 
    ORDER BY created_at DESC`;
    params.push(`%${search}%`);
  }

  const result = await pool.query(query, params);
  return result.rows;
};

const getEventByIdDb = async (eventId: string) => {
  if (!eventId || typeof eventId !== "string") {
    throw new AppError(400, "Invalid event ID");
  }

  const result = await pool.query(
    `
    SELECT events.*,
       json_build_object(
         'id', users.id,
         'name', users.name,
         'email', users.email
       ) AS organizer
     FROM events
     JOIN users ON events.organizer_id = users.id
     WHERE events.id = $1
     `,
    [eventId],
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }
  return result.rows[0];
};

const updateEventDb = async (
  eventId: string,
  organizerId: number,
  payload: Partial<CreateEventInput>,
) => {
  if (!eventId || typeof eventId !== "string") {
    throw new AppError(400, "Invalid event ID");
  }
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (
    !title &&
    !description &&
    !category &&
    !date &&
    !location &&
    !total_seats &&
    !price
  ) {
    throw new AppError(400, "At least one field must be provided for update");
  }

  if (total_seats !== undefined && total_seats <= 0) {
    throw new AppError(400, "Total seats must be a positive number");
  }

  const existingEvent = await pool.query("SELECT * FROM events WHERE id = $1", [
    eventId,
  ]);

  if (existingEvent.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  if (existingEvent.rows[0].organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to update this event");
  }

  let availableSeats: number | undefined;

  if (total_seats !== undefined) {
    const bookingResult = await pool.query(
      `
      SELECT SUM(tickets_booked) AS sold_tickets
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
    `,
      [eventId],
    );

    const soldTickets = Number(bookingResult.rows[0].sold_tickets) || 0;

    if (total_seats < soldTickets) {
      throw new AppError(
        400,
        "Total seats can't be less than the number of tickets already sold",
      );
    }

    availableSeats = total_seats - soldTickets;
  }

  const result = await pool.query(
    `
        UPDATE events
        SET title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            date = COALESCE($4, date),
            location = COALESCE($5, location),
            total_seats = COALESCE($6, total_seats),
            available_seats = COALESCE($7, available_seats),
            price = COALESCE($8, price),
            updated_at = NOW()
        WHERE id = $9
        RETURNING *;
      `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      availableSeats,
      price,
      eventId,
    ],
  );
  return result.rows[0];
};

const deleteEventDb = async (eventId: string, organizerId: number) => {
  if (!eventId || typeof eventId !== "string") {
    throw new AppError(400, "Invalid event ID");
  }

  const existingEvent = await pool.query("SELECT * FROM events WHERE id = $1", [
    eventId,
  ]);

  if (existingEvent.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  if (existingEvent.rows[0].organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  const confirmedBookings = await pool.query(
    "SELECT * FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
    [eventId],
  );

  if (confirmedBookings.rows.length > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  const result = await pool.query("DELETE FROM events WHERE id = $1", [
    eventId,
  ]);
  return result.rows[0];
};

export const eventService = {
  createEventDb,
  getEventsDb,
  getEventByIdDb,
  updateEventDb,
  deleteEventDb,
};
