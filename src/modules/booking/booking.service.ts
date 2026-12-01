import type { PoolClient } from "pg";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

export interface BookingRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
  event?: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
}

export async function createBooking(
  userId: number,
  eventId: number,
  ticketsBooked: number
): Promise<BookingRow> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      `SELECT id, title, date, available_seats, price, organizer_id
       FROM events WHERE id = $1 FOR UPDATE`,
      [eventId]
    );
    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot book an event that has already started");
    }
    if (event.organizer_id === userId) {
      throw new AppError(403, "You cannot book your own event");
    }
    if (event.available_seats < ticketsBooked) {
      throw new AppError(400, "Not enough seats available");
    }

    const totalPrice = Number(event.price) * ticketsBooked;
    const bookingResult = await client.query<BookingRow>(
      `INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [eventId, userId, ticketsBooked, totalPrice]
    );
    await client.query(
      "UPDATE events SET available_seats = available_seats - $1 WHERE id = $2",
      [ticketsBooked, eventId]
    );
    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getMyBookings(attendeeId: number): Promise<BookingRow[]> {
  const result = await pool.query<BookingRow>(
    `SELECT b.*, json_build_object(
              'id', e.id,
              'title', e.title,
              'date', e.date,
              'location', e.location
            ) AS event
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );
  return result.rows;
}

export async function cancelBooking(
  bookingId: number,
  attendeeId: number
): Promise<BookingRow> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN");
    const bookingResult = await client.query<BookingRow>(
      "SELECT * FROM bookings WHERE id = $1 FOR UPDATE",
      [bookingId]
    );
    const booking = bookingResult.rows[0];
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }
    if (booking.attendee_id !== attendeeId) {
      throw new AppError(403, "You can only cancel your own bookings");
    }
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    const eventResult = await client.query(
      "SELECT date FROM events WHERE id = $1 FOR UPDATE",
      [booking.event_id]
    );
    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot cancel a booking after the event has started");
    }

    await client.query(
      "UPDATE events SET available_seats = available_seats + $1 WHERE id = $2",
      [booking.tickets_booked, booking.event_id]
    );
    const cancelled = await client.query<BookingRow>(
      `UPDATE bookings SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );
    await client.query("COMMIT");
    return cancelled.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
