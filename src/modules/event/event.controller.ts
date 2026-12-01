import type { RequestHandler } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendSuccess } from "../../utils/response";
import { AppError } from "../../utils/AppError";
import { validateCreateEvent, validateUpdateEvent } from "./event.validation";
import * as eventService from "./event.service";

function eventId(req: Parameters<RequestHandler>[0]) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid event id");
  }
  return id;
}

export const createEvent: RequestHandler = catchAsync(async (req, res) => {
  const validation = validateCreateEvent(req.body);
  if (!validation.data) {
    throw new AppError(400, "Invalid event data", validation.errors);
  }
  if (!req.user) throw new AppError(401, "Authentication required");

  const event = await eventService.createEvent(validation.data, Number(req.user.id));
  sendSuccess(res, event, "Event created successfully", 201);
});

export const getAllEvents: RequestHandler = catchAsync(async (req, res) => {
  const events = await eventService.getAllEvents({
    search: typeof req.query.search === "string" ? req.query.search : undefined
  });
  sendSuccess(res, events, "Events retrieved successfully");
});

export const getEventById: RequestHandler = catchAsync(async (req, res) => {
  const event = await eventService.getEventById(eventId(req));
  sendSuccess(res, event, "Event retrieved successfully");
});

export const updateEvent: RequestHandler = catchAsync(async (req, res) => {
  const validation = validateUpdateEvent(req.body);
  if (!validation.data) {
    throw new AppError(400, "Invalid event data", validation.errors);
  }
  if (!req.user) throw new AppError(401, "Authentication required");

  const event = await eventService.updateEvent(
    eventId(req),
    Number(req.user.id),
    validation.data
  );
  sendSuccess(res, event, "Event updated successfully");
});

export const deleteEvent: RequestHandler = catchAsync(async (req, res) => {
  if (!req.user) throw new AppError(401, "Authentication required");
  await eventService.deleteEvent(eventId(req), Number(req.user.id));
  sendSuccess(res, null, "Event deleted successfully");
});
