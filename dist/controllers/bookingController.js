"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllBookings = exports.updateBookingStatus = exports.getBookingById = exports.assignDoctor = exports.createBooking = void 0;
// import { Booking } from '../models/Booking';
const MockBooking_1 = require("../models/MockBooking");
const doctorAssignmentService_1 = require("../services/doctorAssignmentService");
const whatsappService_1 = require("../services/whatsappService");
const doctorAssignmentService = new doctorAssignmentService_1.DoctorAssignmentService();
const whatsappService = new whatsappService_1.WhatsAppService();
/**
 * Create a new booking request
 * POST /api/bookings
 */
const createBooking = async (req, res) => {
    try {
        const { patientName, phone, address, latitude, longitude, symptoms } = req.body;
        // Validate required fields
        if (!patientName || !phone || !address || !symptoms) {
            res.status(400).json({
                success: false,
                message: 'All fields are required: patientName, phone, address, symptoms'
            });
            return;
        }
        // Validate coordinates (allow 0,0 but check for undefined/null and valid ranges)
        if (latitude === undefined || latitude === null || longitude === undefined || longitude === null ||
            typeof latitude !== 'number' || typeof longitude !== 'number' ||
            latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            res.status(400).json({
                success: false,
                message: 'Valid latitude and longitude coordinates are required (latitude: -90 to 90, longitude: -180 to 180)'
            });
            return;
        }
        // Create new booking
        const booking = new MockBooking_1.MockBooking({
            patientName,
            phone,
            address,
            latitude,
            longitude,
            symptoms,
            status: 'pending'
        });
        await booking.save();
        console.log(`📝 New booking created: ${booking._id} for ${patientName}`);
        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: booking
        });
    }
    catch (error) {
        console.error('❌ Error creating booking:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};
exports.createBooking = createBooking;
/**
 * Assign a doctor to a booking
 * POST /api/assign-doctor
 */
const assignDoctor = async (req, res) => {
    try {
        const { bookingId } = req.body;
        if (!bookingId) {
            res.status(400).json({
                success: false,
                message: 'Booking ID is required'
            });
            return;
        }
        // Assign doctor using the service
        const updatedBooking = await doctorAssignmentService.assignDoctor(bookingId);
        if (!updatedBooking) {
            res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Doctor assigned successfully',
            data: updatedBooking
        });
    }
    catch (error) {
        console.error('❌ Error assigning doctor:', error);
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Internal server error'
        });
    }
};
exports.assignDoctor = assignDoctor;
/**
 * Get booking status by ID
 * GET /api/bookings/:id
 */
const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await MockBooking_1.MockBooking.findById(id).populate('doctor');
        if (!booking) {
            res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: booking
        });
    }
    catch (error) {
        console.error('❌ Error fetching booking:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};
exports.getBookingById = getBookingById;
/**
 * Update booking status
 * PATCH /api/bookings/:id/status
 */
const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, message } = req.body;
        const validStatuses = ['pending', 'assigned', 'confirmed', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
            return;
        }
        const booking = await MockBooking_1.MockBooking.findByIdAndUpdate(id, { status }, { new: true }).populate('doctor');
        if (!booking) {
            res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
            return;
        }
        // Send WhatsApp notification if message provided
        if (message) {
            await whatsappService.sendStatusUpdate(booking.phone, status, message);
        }
        // Release doctor if booking is completed or cancelled
        if (status === 'completed' || status === 'cancelled') {
            await doctorAssignmentService.releaseDoctorFromBooking(id);
        }
        res.status(200).json({
            success: true,
            message: 'Booking status updated successfully',
            data: booking
        });
    }
    catch (error) {
        console.error('❌ Error updating booking status:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};
exports.updateBookingStatus = updateBookingStatus;
/**
 * Get all bookings with pagination
 * GET /api/bookings
 */
const getAllBookings = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status;
        const query = status ? { status } : {};
        const skip = (page - 1) * limit;
        const [bookings, total] = await Promise.all([
            MockBooking_1.MockBooking.find(query)
                .populate('doctor')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            MockBooking_1.MockBooking.countDocuments(query)
        ]);
        res.status(200).json({
            success: true,
            data: bookings,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        console.error('❌ Error fetching bookings:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};
exports.getAllBookings = getAllBookings;
