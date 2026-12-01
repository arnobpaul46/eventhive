import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import * as eventController from "./event.controller";

const router = Router();

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);
router.post("/", authMiddleware, requireRole("organizer"), eventController.createEvent);
router.patch("/:id", authMiddleware, requireRole("organizer"), eventController.updateEvent);
router.delete("/:id", authMiddleware, requireRole("organizer"), eventController.deleteEvent);

export default router;
