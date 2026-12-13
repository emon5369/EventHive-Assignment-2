import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";

const bookTicket = async (
  attendeeId: number,
  payload: { event_id: number; tickets_booked: number },
) => {
  const { event_id, tickets_booked } = payload;

  if (!event_id || !tickets_booked) {
    throw new AppError(
      400,
      "Invalid request: Event ID and Tickets Booked are required",
    );
  }

  if (tickets_booked <= 0) {
    throw new AppError(400, "Tickets Booked must be a positive number");
  }

  if (typeof event_id !== "number" || typeof tickets_booked !== "number") {
    throw new AppError(400, "Event ID and Tickets Booked must be numbers");
  }

  const eventResult = await pool.query(
    `
        SELECT * FROM events WHERE id = $1`,
    [event_id],
  );

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  if (eventResult.rows[0].organizer_id === attendeeId) {
    throw new AppError(
      403,
      "Organizer cannot book tickets for their own event",
    );
  }

  const currentDate = new Date();
  if (eventResult.rows[0].date < currentDate) {
    throw new AppError(400, "Cannot book tickets for past events");
  }

  const availableSeats = eventResult.rows[0].available_seats;
  if (availableSeats < tickets_booked) {
    throw new AppError(400, "Insufficient available seats");
  }

  const total_price = tickets_booked * eventResult.rows[0].price;

  await pool.query(
    `UPDATE events SET available_seats = available_seats - $1 WHERE id = $2 RETURNING available_seats`,
    [tickets_booked, event_id],
  );

  const bookingResult = await pool.query(
    `
      INSERT INTO bookings (attendee_id, event_id, tickets_booked, total_price)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
    [attendeeId, event_id, tickets_booked, total_price],
  );
  return bookingResult.rows[0];
};

const getBookings = async (attendeeId: number) => {
  const bookingsResult = await pool.query(
    `
      SELECT b.id, 
      json_build_object(
        'id', e.id, 
        'title', e.title, 
        'date', e.date, 
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
    `,
    [attendeeId],
  );
  return bookingsResult.rows;
};

const cancelBooking = async (bookingId: string, attendeeId: number) => {
  if (!bookingId || !attendeeId) {
    throw new AppError(400, "Invalid request: Booking ID and Attendee ID are required");
  }

  const bookingResult = await pool.query(
    `SELECT * FROM bookings WHERE id = $1 AND attendee_id = $2`,
    [bookingId, attendeeId],
  );

  if (bookingResult.rowCount === 0) {
    throw new AppError(404, "Booking not found");
  }

  const booking = bookingResult.rows[0];
  if (booking.attendee_id !== attendeeId) {
    throw new AppError(403, "Booking belongs to a different user");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  const eventResult = await pool.query(
    `SELECT date FROM events WHERE id = $1`,
    [booking.event_id],
  );

  const currentDate = new Date();
  if (eventResult.rows[0]?.date < currentDate) {
    throw new AppError(400, "Event has already passed");
  }

  const cancelResult = await pool.query(
    `
    UPDATE bookings 
    SET status = 'cancelled', 
        updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [bookingId],
  );

  await pool.query(
    `
    UPDATE events
    SET available_seats = available_seats + $1
    WHERE id = $2`,
    [booking.tickets_booked, booking.event_id],
  );

  return cancelResult.rows[0];
};

export const bookingService = {
  bookTicket,
  getBookings,
  cancelBooking,
};
