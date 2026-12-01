import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

function getToken(authorization: string | undefined): string | undefined {
  if (!authorization) {
    return undefined;
  }

  const parts = authorization.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0];
  }
  if (parts.length !== 2) {
    return undefined;
  }

  if (parts[0].toLowerCase() !== "bearer") {
    return undefined;
  }

  return parts[1];
}

export const authMiddleware: RequestHandler = (req, _res, next) => {
  const token = getToken(req.headers.authorization);

  if (!token) {
    return next(new AppError(401, "Authentication token is required"));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "string" && typeof decoded.id !== "number" ||
      typeof decoded.role !== "string"
    ) {
      return next(new AppError(401, "Invalid authentication token"));
    }

    const payload = decoded as JwtPayload & { id: string | number; role: string };
    if (payload.role !== "attendee" && payload.role !== "organizer") {
      return next(new AppError(401, "Invalid authentication token"));
    }

    req.user = { id: String(payload.id), role: payload.role };
    return next();
  } catch {
    return next(new AppError(401, "Invalid or expired authentication token"));
  }
};
