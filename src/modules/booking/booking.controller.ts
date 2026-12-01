import type { RequestHandler } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendSuccess } from "../../utils/response";
import { AppError } from "../../utils/AppError";
import { validateCreateBooking } from "./booking.validation";
import * as bookingService from "./booking.service";

function bookingId(req: Parameters<RequestHandler>[0]) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid booking id");
  }
  return id;
}

export const createBooking: RequestHandler = catchAsync(async (req, res) => {
  const input = validateCreateBooking(req.body);
  if (!input) {
    throw new AppError(400, "Invalid booking data");
  }
  if (!req.user) throw new AppError(401, "Authentication required");

  const booking = await bookingService.createBooking(
    Number(req.user.id),
    input.event_id,
    input.tickets_booked
  );
  sendSuccess(res, booking, "Tickets booked successfully", 201);
});

export const getMyBookings: RequestHandler = catchAsync(async (req, res) => {
  if (!req.user) throw new AppError(401, "Authentication required");
  const bookings = await bookingService.getMyBookings(Number(req.user.id));
  sendSuccess(res, bookings, "Bookings retrieved successfully");
});

export const cancelBooking: RequestHandler = catchAsync(async (req, res) => {
  if (!req.user) throw new AppError(401, "Authentication required");
  const booking = await bookingService.cancelBooking(
    bookingId(req),
    Number(req.user.id)
  );
  sendSuccess(res, booking, "Booking cancelled successfully");
});
