"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bookingControllerFixed_1 = require("../controllers/bookingControllerFixed");
const router = (0, express_1.Router)();
// POST /api/bookings - Create new booking
router.post('/', bookingControllerFixed_1.createBooking);
// POST /api/assign-doctor - Assign doctor to booking  
router.post('/assign-doctor', bookingControllerFixed_1.assignDoctor);
// GET /api/bookings - Get all bookings with pagination
router.get('/', bookingControllerFixed_1.getAllBookings);
// GET /api/bookings/:id - Get booking by ID
router.get('/:id', bookingControllerFixed_1.getBookingById);
// PATCH /api/bookings/:id/status - Update booking status
router.patch('/:id/status', bookingControllerFixed_1.updateBookingStatus);
exports.default = router;
