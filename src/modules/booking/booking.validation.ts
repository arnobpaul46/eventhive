export interface CreateBookingInput {
  event_id: number;
  tickets_booked: number;
}

export function validateCreateBooking(body: unknown): CreateBookingInput | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const eventId = typeof input.event_id === "string" || typeof input.event_id === "number"
    ? Number(input.event_id)
    : NaN;
  const ticketsBooked = typeof input.tickets_booked === "string" || typeof input.tickets_booked === "number"
    ? Number(input.tickets_booked)
    : NaN;

  if (!Number.isInteger(eventId) || eventId <= 0) return null;
  if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) return null;

  return { event_id: eventId, tickets_booked: ticketsBooked };
}
