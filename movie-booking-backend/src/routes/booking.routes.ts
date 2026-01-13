import express, { Router } from "express";
import { getBlockedSeats, blockSeats, confirmBooking } from "../controllers/booking.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import optionalAuthMiddleware from "../middlewares/optionalAuth.middleware.js";

const router: Router = express.Router();

router.get("/blocked", optionalAuthMiddleware, getBlockedSeats);
router.post("/block", authMiddleware, blockSeats);
router.post("/confirm", authMiddleware, confirmBooking);

export default router;
