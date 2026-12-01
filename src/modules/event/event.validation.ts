export interface CreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  totalSeats: number;
  price: number;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  totalSeats?: number;
  price?: number;
}

function positiveInteger(value: unknown): number | null {
  const number = typeof value === "string" || typeof value === "number"
    ? Number(value)
    : NaN;
  return Number.isInteger(number) && number > 0 ? number : null;
}

function nonnegativeNumber(value: unknown): number | null {
  const number = typeof value === "string" || typeof value === "number"
    ? Number(value)
    : NaN;
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export function validateCreateEvent(body: unknown): CreateEventInput | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const category = typeof input.category === "string" ? input.category.trim() : "";
  const location = typeof input.location === "string" ? input.location.trim() : "";
  const date = typeof input.date === "string" ? input.date.trim() : "";
  const totalSeats = positiveInteger(input.totalSeats);
  const price = nonnegativeNumber(input.price);

  if (title.length < 2 || title.length > 255) return null;
  if (description.length < 10) return null;
  if (category.length < 2 || category.length > 100) return null;
  if (location.length < 2 || location.length > 255) return null;
  if (!date || Number.isNaN(Date.parse(date))) return null;
  if (totalSeats === null || price === null) return null;

  return { title, description, category, date, location, totalSeats, price };
}

export function validateUpdateEvent(body: unknown): UpdateEventInput | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const result: UpdateEventInput = {};

  if (input.title !== undefined) {
    if (typeof input.title !== "string" || input.title.trim().length < 2 || input.title.trim().length > 255) return null;
    result.title = input.title.trim();
  }
  if (input.description !== undefined) {
    if (typeof input.description !== "string" || input.description.trim().length < 10) return null;
    result.description = input.description.trim();
  }
  if (input.category !== undefined) {
    if (typeof input.category !== "string" || input.category.trim().length < 2 || input.category.trim().length > 100) return null;
    result.category = input.category.trim();
  }
  if (input.location !== undefined) {
    if (typeof input.location !== "string" || input.location.trim().length < 2 || input.location.trim().length > 255) return null;
    result.location = input.location.trim();
  }
  if (input.date !== undefined) {
    if (typeof input.date !== "string" || !input.date.trim() || Number.isNaN(Date.parse(input.date))) return null;
    result.date = input.date.trim();
  }
  if (input.totalSeats !== undefined) {
    const totalSeats = positiveInteger(input.totalSeats);
    if (totalSeats === null) return null;
    result.totalSeats = totalSeats;
  }
  if (input.price !== undefined) {
    const price = nonnegativeNumber(input.price);
    if (price === null) return null;
    result.price = price;
  }

  return result;
}
