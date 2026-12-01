import type { PoolClient } from "pg";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

interface CreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

interface UpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

export interface EventRow {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventDetailRow extends EventRow {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

export async function createEvent(input: CreateEventInput, organizerId: number): Promise<EventRow> {
  const eventDate = new Date(input.date);
  if (eventDate.getTime() <= Date.now()) {
    throw new AppError(400, "Event date must be in the future");
  }

  const result = await pool.query<EventRow>(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [    input.title, input.description, input.category, eventDate, input.location,
    input.total_seats, input.price, organizerId]
  );
  return result.rows[0];
}

export async function getAllEvents(filters: {
  search?: string;
}): Promise<EventRow[]> {
  const conditions: string[] = [];
  const values: Array<string> = [];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(`(title ILIKE $${values.length} OR description ILIKE $${values.length})`);
  }

  let sql = "SELECT * FROM events";
  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }
  sql += " ORDER BY created_at DESC";

  const result = await pool.query<EventRow>(sql, values);
  return result.rows;
}

export async function getEventById(id: number): Promise<EventDetailRow> {
  const result = await pool.query<EventDetailRow>(
    `SELECT e.*, json_build_object(
       'id', u.id, 'name', u.name, 'email', u.email
     ) AS organizer
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );
  if (!result.rows[0]) {
    throw new AppError(404, "Event not found");
  }
  return result.rows[0];
}

export async function updateEvent(
  id: number,
  organizerId: number,
  input: UpdateEventInput
): Promise<EventRow> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query<EventRow>(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [id]
    );
    const event = existing.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id !== organizerId) {
      throw new AppError(403, "You can only update your own events");
    }

    if (input.date) {
      const eventDate = new Date(input.date);
      if (eventDate.getTime() <= Date.now()) {
        throw new AppError(400, "Event date must be in the future");
      }
    }

    const values = {
      title: input.title ?? event.title,
      description: input.description ?? event.description,
      category: input.category ?? event.category,
      date: input.date ? new Date(input.date) : event.date,
      location: input.location ?? event.location,
      total_seats: input.total_seats ?? event.total_seats,
      price: input.price ?? Number(event.price)
    };

    const soldResult = await client.query<{ sold: string }>(
      `SELECT COALESCE(SUM(tickets_booked), 0)::text AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id]
    );
    const soldSeats = Number(soldResult.rows[0]?.sold ?? 0);

    if (input.total_seats !== undefined && values.total_seats < soldSeats) {
      throw new AppError(400, "Total seats cannot be lower than seats already booked");
    }
    const availableSeats = input.total_seats !== undefined
      ? values.total_seats - soldSeats
      : event.available_seats;

    const result = await client.query<EventRow>(
      `UPDATE events
       SET title = $1, description = $2, category = $3, date = $4,
           location = $5, total_seats = $6, available_seats = $7, price = $8
       WHERE id = $9
       RETURNING *`,
      [values.title, values.description, values.category, values.date, values.location,
        values.total_seats, availableSeats, values.price, id]
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteEvent(id: number, organizerId: number): Promise<void> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<EventRow>(
      "SELECT id, organizer_id FROM events WHERE id = $1 FOR UPDATE",
      [id]
    );
    if (!result.rows[0]) {
      throw new AppError(404, "Event not found");
    }
    if (result.rows[0].organizer_id !== organizerId) {
      throw new AppError(403, "You can only delete your own events");
    }

    const confirmed = await client.query(
      "SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
      [id]
    );
    if (confirmed.rowCount && confirmed.rowCount > 0) {
      throw new AppError(400, "Cannot delete an event with confirmed bookings");
    }

    await client.query("DELETE FROM events WHERE id = $1", [id]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
