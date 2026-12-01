import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body"
    });
  }

  const isOperationalError = error instanceof AppError;
  const statusCode = isOperationalError ? error.statusCode : 500;
  const message = isOperationalError
    ? error.message
    : process.env.NODE_ENV === "production"
      ? "Internal server error"
      : error instanceof Error
        ? error.message
        : "Internal server error";

  if (!isOperationalError) {
    console.error("Unhandled application error", error);
  }

  const response: {
    success: false;
    message: string;
    errors?: Array<{ field: string; message: string }>;
  } = {
    success: false,
    message
  };

  if (
    process.env.NODE_ENV !== "production" &&
    error instanceof AppError &&
    error.validationErrors
  ) {
    response.errors = error.validationErrors;
  }

  res.status(statusCode).json(response);
};
