import "dotenv/config";

const databaseUrl = process.env.DATABASE_URL?.trim();
const jwtSecret = process.env.JWT_SECRET?.trim();

if (!databaseUrl) {
  throw new Error("Invalid environment configuration: DATABASE_URL is required");
}

if (!jwtSecret) {
  throw new Error("Invalid environment configuration: JWT_SECRET is required");
}

export const env = {
  DATABASE_URL: databaseUrl,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN?.trim() || "7d"
};

export function getPort(): number {
  const port = process.env.PORT ? Number(process.env.PORT) : 5000;
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("Invalid environment configuration: PORT must be a positive integer");
  }
  return port;
}
