import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError";

export function requireRole(role: "attendee" | "organizer"): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required"));
    }

    if (req.user.role !== role) {
      return next(new AppError(403, "You are not authorized to perform this action"));
    }

    return next();
  };
}
