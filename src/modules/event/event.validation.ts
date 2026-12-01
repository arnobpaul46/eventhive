export interface CreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export interface ValidationResult<T> {
  data: T | null;
  errors: ValidationErrorDetail[];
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

export function validateCreateEvent(body: unknown): ValidationResult<CreateEventInput> {
  if (!body || typeof body !== "object") {
    return { data: null, errors: [{ field: "body", message: "must be an object" }] };
  }

  const input = body as Record<string, unknown>;
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const category = typeof input.category === "string" ? input.category.trim() : "";
  const location = typeof input.location === "string" ? input.location.trim() : "";
  const date = typeof input.date === "string" ? input.date.trim() : "";
  const totalSeats = positiveInteger(input.total_seats);
  const price = nonnegativeNumber(input.price);
  const errors: ValidationErrorDetail[] = [];

  if (title.length < 2 || title.length > 255) {
    errors.push({ field: "title", message: "must be between 2 and 255 characters" });
  }
  if (description.length < 10) {
    errors.push({ field: "description", message: "must be at least 10 characters" });
  }
  if (category.length < 2 || category.length > 100) {
    errors.push({ field: "category", message: "must be between 2 and 100 characters" });
  }
  if (location.length < 2 || location.length > 255) {
    errors.push({ field: "location", message: "must be between 2 and 255 characters" });
  }
  if (!date || Number.isNaN(Date.parse(date))) {
    errors.push({ field: "date", message: "must be a valid date string" });
  }
  if (totalSeats === null) {
    errors.push({
      field: "total_seats",
      message: "must be a positive integer"
    });
  }
  if (price === null) {
    errors.push({ field: "price", message: "must be a nonnegative number" });
  }

  if (errors.length > 0 || totalSeats === null || price === null) {
    return { data: null, errors };
  }

  return {
    data: { title, description, category, date, location, total_seats: totalSeats, price },
    errors
  };
}

export function validateUpdateEvent(body: unknown): ValidationResult<UpdateEventInput> {
  if (!body || typeof body !== "object") {
    return { data: null, errors: [{ field: "body", message: "must be an object" }] };
  }

  const input = body as Record<string, unknown>;
  const result: UpdateEventInput = {};
  const errors: ValidationErrorDetail[] = [];

  if (input.title !== undefined) {
    if (typeof input.title !== "string" || input.title.trim().length < 2 || input.title.trim().length > 255) {
      errors.push({ field: "title", message: "must be a string between 2 and 255 characters" });
    } else {
      result.title = input.title.trim();
    }
  }
  if (input.description !== undefined) {
    if (typeof input.description !== "string" || input.description.trim().length < 10) {
      errors.push({ field: "description", message: "must be a string of at least 10 characters" });
    } else {
      result.description = input.description.trim();
    }
  }
  if (input.category !== undefined) {
    if (typeof input.category !== "string" || input.category.trim().length < 2 || input.category.trim().length > 100) {
      errors.push({ field: "category", message: "must be a string between 2 and 100 characters" });
    } else {
      result.category = input.category.trim();
    }
  }
  if (input.location !== undefined) {
    if (typeof input.location !== "string" || input.location.trim().length < 2 || input.location.trim().length > 255) {
      errors.push({ field: "location", message: "must be a string between 2 and 255 characters" });
    } else {
      result.location = input.location.trim();
    }
  }
  if (input.date !== undefined) {
    if (typeof input.date !== "string" || !input.date.trim() || Number.isNaN(Date.parse(input.date))) {
      errors.push({ field: "date", message: "must be a valid date string" });
    } else {
      result.date = input.date.trim();
    }
  }
  if (input.total_seats !== undefined) {
    const totalSeats = positiveInteger(input.total_seats);
    if (totalSeats === null) {
      errors.push({ field: "total_seats", message: "must be a positive integer" });
    } else {
      result.total_seats = totalSeats;
    }
  }
  if (input.price !== undefined) {
    const price = nonnegativeNumber(input.price);
    if (price === null) {
      errors.push({ field: "price", message: "must be a nonnegative number" });
    } else {
      result.price = price;
    }
  }

  if (Object.keys(result).length === 0) {
    errors.push({ field: "body", message: "at least one field is required" });
  }

  return errors.length > 0 ? { data: null, errors } : { data: result, errors };
}
