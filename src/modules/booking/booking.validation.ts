export interface CreateBookingInput {
  eventId: number;
  ticketsBooked: number;
}

export function validateCreateBooking(body: unknown): CreateBookingInput | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const eventId = typeof input.eventId === "string" || typeof input.eventId === "number"
    ? Number(input.eventId)
    : NaN;
  const ticketsBooked = typeof input.ticketsBooked === "string" || typeof input.ticketsBooked === "number"
    ? Number(input.ticketsBooked)
    : NaN;

  if (!Number.isInteger(eventId) || eventId <= 0) return null;
  if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) return null;

  return { eventId, ticketsBooked };
}
