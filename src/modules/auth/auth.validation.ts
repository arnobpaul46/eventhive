export interface SignupInput {
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

export interface LoginInput {
  email: string;
  password: string;
}

function isEmail(value: unknown): value is string {
  return typeof value === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validateSignup(body: unknown): SignupInput | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = isEmail(input.email) ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  const role = input.role === undefined
    ? "attendee"
    : input.role;

  if (name.length < 2 || name.length > 100) return null;
  if (!email) return null;
  if (password.length < 6 || password.length > 72) return null;
  if (role !== "attendee" && role !== "organizer") return null;

  return { name, email, password, role };
}

export function validateLogin(body: unknown): LoginInput | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const email = isEmail(input.email) ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!email || password.length < 1) return null;
  return { email, password };
}
