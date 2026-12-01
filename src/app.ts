import express from "express";
import { errorMiddleware } from "./middleware/error.middleware";
import { notFoundMiddleware } from "./middleware/not-found.middleware";
import { sendSuccess } from "./utils/response";
import authRoutes from "./modules/auth/auth.route";
import eventRoutes from "./modules/event/event.route";
import bookingRoutes from "./modules/booking/booking.route";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  sendSuccess(res, { status: "healthy" }, "EventHive API is running");
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
